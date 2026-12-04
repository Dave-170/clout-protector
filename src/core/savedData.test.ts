import { describe, expect, it } from 'vitest'
import { exportState, importState, recordExport, removeExport, type SavedData } from './savedData'
import type { Snapshot } from './snapshots'

const snap = (iso: string, followers: string[], following: string[]): Snapshot => ({
  takenAt: Date.parse(iso),
  followers,
  following,
})

describe('recordExport', () => {
  const empty: SavedData = { keep: [], done: [], snapshots: [] }

  it('keeps exports in the order Instagram made them, even when an older one is loaded later', () => {
    const june = snap('2026-06-01', ['a', 'b'], ['a'])
    const march = snap('2026-03-01', ['a'], ['a'])
    const result = recordExport(recordExport(empty, june), march)
    expect(result.snapshots.map((s) => s.takenAt)).toEqual([march.takenAt, june.takenAt])
  })

  it('ignores the same export loaded twice', () => {
    const june = snap('2026-06-01', ['a'], ['a'])
    const again = { ...june }
    expect(recordExport(recordExport(empty, june), again).snapshots).toHaveLength(1)
  })

  it('forgets ticks on accounts the newest export shows you no longer follow', () => {
    const saved: SavedData = { keep: [], done: ['gone_gary', 'still_sam'], snapshots: [] }
    const result = recordExport(saved, snap('2026-06-01', [], ['still_sam']))
    expect(result.done).toEqual(['still_sam'])
  })

  it('leaves ticks alone when the export loaded is older than the newest one', () => {
    const saved: SavedData = {
      keep: [],
      done: ['still_sam'],
      snapshots: [snap('2026-06-01', [], ['still_sam'])],
    }
    const result = recordExport(saved, snap('2026-01-01', [], ['someone_else']))
    expect(result.done).toEqual(['still_sam'])
  })

  it('remembers at most 50 exports, dropping the oldest', () => {
    let saved = empty
    for (let week = 1; week <= 52; week++) {
      saved = recordExport(saved, { takenAt: week * 604_800_000, followers: [`f${week}`], following: [] })
    }
    expect(saved.snapshots).toHaveLength(50)
    expect(saved.snapshots[0]?.followers).toEqual(['f3'])
  })
})

const saved: SavedData = {
  keep: ['celeb_chef'],
  done: ['gym_cat'],
  snapshots: [{ takenAt: Date.parse('2026-03-01'), followers: ['a'], following: ['a', 'gym_cat'] }],
}

describe('removeExport', () => {
  it('forgets one past export and keeps the rest, along with the keep list and ticks', () => {
    const march = snap('2026-03-01', ['a'], ['a'])
    const june = snap('2026-06-01', ['a', 'b'], ['a'])
    const saved: SavedData = { keep: ['star'], done: ['a'], snapshots: [march, june] }

    expect(removeExport(saved, june.takenAt)).toEqual({ keep: ['star'], done: ['a'], snapshots: [march] })
  })
})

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
