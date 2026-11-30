import { expect, test } from 'claude-code/testing'

import { ATTENTION_AT, attentionOf } from '../hooks/attention'
import type { AttentionFacts } from '../hooks/attention'
import { LANGUAGES } from '../hooks/i18n'

const en = LANGUAGES.en!
const QUIET: AttentionFacts = { gaps: [], isReviewDue: false, isUnchecked: false, shell: 0, delegated: 0, hasGreenRun: true, edits: new Map(), edited: ['/w/a.ts'], streak: 0, person: 'none', isCodeEdited: true }
const score = (f: Partial<AttentionFacts>) => attentionOf(en, { ...QUIET, ...f }).score

test('a turn the mod can vouch for scores 0', () => {
  expect(attentionOf(en, QUIET)).toEqual({ score: 0, why: [] })
})

test('each fact alone takes its weight', () => {
  expect(score({ gaps: ['test failed: npm test'] })).toBe(50)
  expect(score({ isReviewDue: true })).toBe(50)
  expect(score({ isUnchecked: true })).toBe(40)
  // A gap already says what was not verified.
  expect(score({ isUnchecked: true, gaps: ['test is stale'] })).toBe(50)
  expect(score({ shell: 2 })).toBe(30)
  expect(score({ delegated: 1, hasGreenRun: false })).toBe(25)
  expect(score({ delegated: 1 })).toBe(0)
  expect(score({ edits: new Map([['/w/a.ts', 4]]) })).toBe(20)
  expect(score({ edits: new Map([['/w/a.ts', 3]]) })).toBe(0)
  expect(score({ edited: Array.from({ length: 11 }, (_, i) => `/w/${i}.ts`) })).toBe(20)
  expect(score({ streak: 3 })).toBe(15)
  expect(score({ base: { base: 'main', ahead: 0, behind: 2, files: ['/w/a.ts'] } })).toBe(30)
  expect(score({ base: { base: 'main', ahead: 0, behind: 2, files: ['/w/other.ts'] } })).toBe(0)
  expect(score({ person: 'low' })).toBe(10)
  expect(score({ person: 'some' })).toBe(35)
  expect(score({ person: 'high' })).toBe(ATTENTION_AT)
  expect(score({ person: undefined })).toBe(10)
  expect(score({ person: undefined, isCodeEdited: false })).toBe(0)
})

test('facts add up, stay under 100, and the three strongest are the reasons', () => {
  const all = attentionOf(en, { ...QUIET, gaps: ['gap one', 'gap two', 'gap three'], isReviewDue: true, shell: 3, delegated: 2, hasGreenRun: false, streak: 5, person: 'high' })
  expect(all.score).toBeGreaterThan(90)
  expect(all.score).toBeLessThan(100)
  expect(all.why).toEqual([en.att.person.high, 'gap one', en.att.review])
  // 1 - 0.5 × 0.7
  expect(score({ gaps: ['gap'], shell: 1 })).toBe(65)
})
