/** One account in a followers or following list. */
export interface Account {
  /** Lowercase Instagram username. */
  username: string
  /** When the follow happened, in milliseconds since the epoch, if the export says. */
  followedAt?: number
}

/** The two lists Clout Protector needs from an Instagram export. */
export interface FollowExport {
  followers: Account[]
  following: Account[]
}

/** An export as read from disk, dated by when Instagram made it. */
export interface DatedExport extends FollowExport {
  /** Milliseconds since the epoch. */
  exportedAt: number
  /**
   * Every dated follow is from the year before the export, as when a short date range was picked.
   * Older follows may be missing from both lists.
   */
  recentOnly?: boolean
}
