#!/usr/bin/env python3
"""Fill missing keys in src/i18n/messages/*.json with the local Ollama model.

Reuses the app's translator (../Ocular/docs/localization/scripts/fill_translations.py) so the
site and the app share one model, one vocabulary and one set of protected terms.
Existing translations are kept. To repair one, explain its meaning in
src/i18n/notes.json (add "@tr" to the key for one language), delete the key from the language file and run this again.
"""

import json
import re
import sys
from collections import Counter
from pathlib import Path

SITE = Path(__file__).resolve().parents[1]
APP_SCRIPTS = SITE.parent / "Ocular/docs/localization/scripts"
sys.path.insert(0, str(APP_SCRIPTS))
import fill_translations as app  # noqa: E402

MESSAGES = SITE / "src/i18n/messages"
KEPT = re.compile(r"\{\w+\}|\n|\b(?:Ocular|Pro\b|RAW\b|ISO\b|65:24)", re.ASCII)
TERMS = ["Recipe", "Film", "Film roll", "White balance", "Highlights", "Shadows", "Exposure", "Daylight", "Free"]


def app_terms(lang: str) -> str:
    """Wording the app itself uses, so that the site and the app say the same thing."""
    strings = app.load_json(app.LOCALIZABLE_PATH)["strings"]
    values = {term: strings[term]["localizations"].get(lang, {}).get("stringUnit", {}).get("value") for term in TERMS}
    return "; ".join(f"{term} -> {value}" for term, value in values.items() if value)


def context(key: str, lang: str, source: str, notes: dict[str, str]) -> str:
    """What the text means where it stands. Repair a wrong translation by explaining it in notes.json."""
    text = notes.get(key) or ("One sentence about a photographic film look" if key.startswith("film.") else "Website text")
    text += f". {notes[f'{key}@{lang}']}" if f"{key}@{lang}" in notes else ""
    line_break = " Keep the line break." if "\n" in source else ""
    return f"{text}.{line_break} Natural wording, not word for word. {notes[f'@{lang}']}."


def valid(source: str, text: str) -> bool:
    # A film name goes into each placeholder, so no fixed suffix after it can be right.
    suffixed = re.search(r"\}['’]", text)
    return bool(text.strip()) and not suffixed and Counter(KEPT.findall(source)) == Counter(KEPT.findall(text))


def fill(lang: str, name: str, source: dict[str, str], notes: dict[str, str]) -> list[str]:
    path = MESSAGES / f"{lang}.json"
    done = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}
    hint = f"{app_terms(lang)}; Darkroom -> {done['nav.darkroom']}"
    missing = [key for key in source if not done.get(key)]
    for size in (app.BATCH_SIZE, 1, 1):
        for start in range(0, len(missing), size):
            batch = [(key, source[key], context(key, lang, source[key], notes)) for key in missing[start : start + size]]
            try:
                result = app.translate_batch(batch, lang, name, hint)
            except (OSError, ValueError) as error:
                print(f"[{lang}] {error}", file=sys.stderr)
                continue
            done |= {key: result[key] for key, text, _ in batch if valid(text, result.get(key, ""))}
        missing = [key for key in source if not done.get(key)]
    ordered = {key: done[key] for key in source if key in done}
    path.write_text(json.dumps(ordered, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{lang}: {len(ordered)}/{len(source)}", *missing, flush=True)
    return missing


def main() -> int:
    source = json.loads((MESSAGES / "en.json").read_text(encoding="utf-8"))
    notes = json.loads((MESSAGES.parent / "notes.json").read_text(encoding="utf-8"))
    wanted = set(sys.argv[1:])
    langs = [pair for pair in app.LANGS if not wanted or pair[0] in wanted]
    return 1 if any([fill(lang, name, source, notes) for lang, name in langs]) else 0


if __name__ == "__main__":
    raise SystemExit(main())
