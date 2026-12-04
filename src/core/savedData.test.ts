import { describe, expect, it } from 'vitest'
import { exportState, importState, type SavedData } from './savedData'

const saved: SavedData = {
  keep: ['celeb_chef'],
  done: ['gym_cat'],
  snapshots: [
    { takenAt: Date.parse('2026-03-01'), followers: ['a'], following: ['a', 'gym_cat'] },
  ],
}

describe('importState', () => {
  it('reads back a file made by "Export my data"', () => {
    expect(importState(exportState(saved))).toEqual(saved)
  })

  it('refuses a file that is not Clout Protector data', () => {
    const instagramFile = JSON.stringify({ relationships_following: [] })
    expect(() => importState(instagramFile)).toThrow(/isn't a Clout Protector data file/)
    expect(() => importState('not json at all')).toThrow(/isn't a Clout Protector data file/)
  })

  it('refuses a data file with broken contents', () => {
    const broken = JSON.stringify({
      app: 'clout-protector',
      version: 1,
      keep: ['ok', 42],
      done: [],
      snapshots: [],
    })
    expect(() => importState(broken)).toThrow(/damaged/)
  })

  it('refuses data from a newer version of the app', () => {
    const future = JSON.stringify({ ...JSON.parse(exportState(saved)), version: 99 })
    expect(() => importState(future)).toThrow(/newer version/)
  })
})
