import { describe, expect, it } from 'vitest'
import { matchLocale } from './context'

describe('matchLocale', () => {
  it.each([
    ['en-US', 'en'],
    ['TR_tr', 'tr'],
    ['de-AT', 'de'],
    ['ja-JP', 'ja'],
    ['zh', 'zh-Hans'],
    ['zh-CN', 'zh-Hans'],
    ['zh-Hans-HK', 'zh-Hans'],
    ['pt', 'pt-BR'],
    ['pt-PT', 'pt-BR'],
    ['zh-TW', null],
    ['nl-NL', null],
    ['  ', null],
  ])('%s -> %s', (raw, expected) => {
    expect(matchLocale(raw)).toBe(expected)
  })
})
