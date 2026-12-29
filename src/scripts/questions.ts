const list = document.querySelector<HTMLElement>('[data-questions]:has([data-search])')!
const search = list.querySelector<HTMLElement>('[data-search]')!
const input = search.querySelector<HTMLInputElement>('input')!
const questions = [...list.querySelectorAll<HTMLDetailsElement>('details')]
const empty = search.querySelector<HTMLElement>('[data-empty]')!

search.hidden = false
input.addEventListener('input', () => {
  const query = input.value.trim().toLowerCase()
  for (const q of questions) q.hidden = !q.textContent.toLowerCase().includes(query)
  empty.hidden = questions.some((q) => !q.hidden)
})
