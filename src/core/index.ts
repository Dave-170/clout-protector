// Clout Protector's core logic: plain TypeScript with no UI, so it can be reused or tested on its own.
export { analyze, type Analysis, type SortOrder, type UserState } from './analyze'
export { avatarHue, avatarInitial } from './avatar'
export { createDemoAccount, type DemoAccount } from './demo'
export { ExportError, isFollowFile, readExport } from './readExport'
export {
  EMPTY_DATA,
  exportState,
  ImportError,
  importState,
  MAX_SNAPSHOTS,
  recordExport,
  removeExport,
  type SavedData,
} from './savedData'
export {
  compareSnapshots,
  compareWithPrevious,
  sameAccounts,
  toSnapshot,
  type Changes,
  type Snapshot,
} from './snapshots'
export type { Account, DatedExport, FollowExport } from './types'

/** Instagram profile link for a username. */
export const profileUrl = (username: string) => `https://www.instagram.com/${encodeURIComponent(username)}/`
