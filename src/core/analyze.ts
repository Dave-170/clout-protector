import type { Account, FollowExport } from './types'

/** What the user has decided about accounts, kept between visits. */
export interface UserState {
  /** Accounts the user is happy to follow without a follow-back. */
  keep: string[]
  /** Accounts the user has ticked off as handled (unfollowed, or dealt with). */
  done: string[]
}

export type SortOrder = 'oldest' | 'newest' | 'az'

export interface Analysis {
  /** You follow them, they don't follow you, and you haven't kept them. Ticked-off accounts come last. */
  notFollowingBack: Account[]
  /** They follow you, you don't follow them. */
  fans: Account[]
  /** Not following back, but kept on purpose. */
  kept: Account[]
  stats: Record<'followers' | 'following' | 'mutuals' | 'notFollowingBack' | 'fans' | 'kept', number>
}

const byName = (a: Account, b: Account) => a.username.localeCompare(b.username, 'en')

/** Undated accounts go after dated ones in both date orders. */
function byDate(direction: 1 | -1) {
  return (a: Account, b: Account) => {
    if (a.followedAt === undefined || b.followedAt === undefined) {
      return (a.followedAt === undefined ? 1 : 0) - (b.followedAt === undefined ? 1 : 0) || byName(a, b)
    }
    return (a.followedAt - b.followedAt) * direction || byName(a, b)
  }
}

const COMPARE: Record<SortOrder, (a: Account, b: Account) => number> = {
  oldest: byDate(1),
  newest: byDate(-1),
  az: byName,
}

export function analyze(data: FollowExport, state: UserState, sort: SortOrder = 'oldest'): Analysis {
  const followers = new Set(data.followers.map((a) => a.username))
  const following = new Set(data.following.map((a) => a.username))
  const keep = new Set(state.keep)
  const done = new Set(state.done)
  const compare = COMPARE[sort]

  const notMutual = data.following.filter((a) => !followers.has(a.username))
  const kept = notMutual.filter((a) => keep.has(a.username)).sort(compare)
  const notFollowingBack = notMutual
    .filter((a) => !keep.has(a.username))
    .sort((a, b) => Number(done.has(a.username)) - Number(done.has(b.username)) || compare(a, b))
  const fans = data.followers.filter((a) => !following.has(a.username)).sort(compare)

  return {
    notFollowingBack,
    fans,
    kept,
    stats: {
      followers: followers.size,
      following: following.size,
      mutuals: following.size - notMutual.length,
      notFollowingBack: notFollowingBack.length,
      fans: fans.length,
      kept: kept.length,
    },
  }
}
