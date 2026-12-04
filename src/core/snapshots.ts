import type { FollowExport } from './types'

/** The usernames from one loaded export, saved so later exports can be compared with it. */
export interface Snapshot {
  takenAt: number
  followers: string[]
  following: string[]
}

export interface Changes {
  since: number
  unfollowedYou: string[]
  newFollowers: string[]
}

function missingFrom(list: string[], other: string[]): string[] {
  const set = new Set(other)
  return list.filter((name) => !set.has(name)).sort((a, b) => a.localeCompare(b, 'en'))
}

export function compareSnapshots(before: Snapshot, after: Snapshot): Changes {
  return {
    since: before.takenAt,
    unfollowedYou: missingFrom(before.followers, after.followers),
    newFollowers: missingFrom(after.followers, before.followers),
  }
}

/** Changes since the newest remembered export made before `current`, if there is one. */
export function compareWithPrevious(snapshots: Snapshot[], current: Snapshot): Changes | undefined {
  const previous = snapshots
    .filter((s) => s.takenAt < current.takenAt)
    .reduce<Snapshot | undefined>((best, s) => (!best || s.takenAt > best.takenAt ? s : best), undefined)
  return previous && compareSnapshots(previous, current)
}

export function toSnapshot(data: FollowExport, takenAt: number): Snapshot {
  return {
    takenAt,
    followers: data.followers.map((a) => a.username),
    following: data.following.map((a) => a.username),
  }
}

/** True when two snapshots hold exactly the same accounts, so loading the same export twice adds nothing. */
export function sameAccounts(a: Snapshot, b: Snapshot): boolean {
  const same = (x: string[], y: string[]) => x.length === y.length && missingFrom(x, y).length === 0
  return same(a.followers, b.followers) && same(a.following, b.following)
}
