import { describe, expect, it } from 'vitest'
import { compareSnapshots, type Snapshot } from './snapshots'

const march: Snapshot = {
  takenAt: Date.parse('2026-03-01'),
  followers: ['loyal_lou', 'flaky_fay', 'drifter_dee'],
  following: ['loyal_lou'],
}
const june: Snapshot = {
  takenAt: Date.parse('2026-06-01'),
  followers: ['loyal_lou', 'zed_new', 'amy_new'],
  following: ['loyal_lou', 'zed_new'],
}

describe('compareSnapshots', () => {
  it('lists who unfollowed you and who newly followed you, A to Z', () => {
    expect(compareSnapshots(march, june)).toEqual({
      since: Date.parse('2026-03-01'),
      unfollowedYou: ['drifter_dee', 'flaky_fay'],
      newFollowers: ['amy_new', 'zed_new'],
    })
  })

  it('finds no changes between identical snapshots', () => {
    const result = compareSnapshots(june, { ...june, takenAt: Date.parse('2026-07-01') })
    expect(result.unfollowedYou).toEqual([])
    expect(result.newFollowers).toEqual([])
  })
})
