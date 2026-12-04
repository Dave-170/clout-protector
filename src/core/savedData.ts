import type { UserState } from './analyze'
import { sameAccounts, type Snapshot } from './snapshots'

/** Everything the app keeps on the device between visits. */
export interface SavedData extends UserState {
  snapshots: Snapshot[]
}

export const EMPTY_DATA: SavedData = { keep: [], done: [], snapshots: [] }

const APP = 'clout-protector'
const VERSION = 1

/** A problem with an imported data file, worded so it can be shown to the user as is. */
export class ImportError extends Error {
  override name = 'ImportError'
}

/** How many past exports to remember. Each is just two lists of usernames. */
export const MAX_SNAPSHOTS = 50

/**
 * Remembers a newly loaded export. Exports are kept in the order Instagram made them, so an older
 * export loaded later still compares the right way round. Loading the same export twice adds nothing.
 * When it's the newest export, ticks on accounts no longer followed are forgotten: the unfollow is confirmed.
 */
export function recordExport(saved: SavedData, snapshot: Snapshot): SavedData {
  const before = saved.snapshots.filter((s) => s.takenAt <= snapshot.takenAt)
  const after = saved.snapshots.filter((s) => s.takenAt > snapshot.takenAt)
  const previous = before.at(-1)
  const isDuplicate = previous !== undefined && sameAccounts(previous, snapshot)
  const snapshots = isDuplicate ? saved.snapshots : [...before, snapshot, ...after].slice(-MAX_SNAPSHOTS)

  if (after.length > 0) return { ...saved, snapshots }
  const stillFollowing = new Set(snapshot.following)
  return { ...saved, snapshots, done: saved.done.filter((name) => stillFollowing.has(name)) }
}

/** Forgets one past export, such as one loaded by mistake. The keep list and ticks stay. */
export function removeExport(saved: SavedData, takenAt: number): SavedData {
  return { ...saved, snapshots: saved.snapshots.filter((s) => s.takenAt !== takenAt) }
}

/** The file written by "Export my data". */
export function exportState(data: SavedData): string {
  return JSON.stringify({ app: APP, version: VERSION, ...data }, null, 2)
}

const isStringList = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string')

const isSnapshot = (v: unknown): v is Snapshot => {
  if (!v || typeof v !== 'object') return false
  const s = v as Record<string, unknown>
  return typeof s.takenAt === 'number' && isStringList(s.followers) && isStringList(s.following)
}

/** Reads a file written by "Export my data", refusing anything else. */
export function importState(text: string): SavedData {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    parsed = undefined
  }
  const file = (parsed && typeof parsed === 'object' ? parsed : {}) as Record<string, unknown>
  if (file.app !== APP) {
    throw new ImportError(
      "This isn't a Clout Protector data file. Choose a file saved with Export my data in Settings.",
    )
  }
  if (typeof file.version !== 'number' || file.version > VERSION) {
    throw new ImportError(
      'This file was made by a newer version of Clout Protector. Reload the app and try again.',
    )
  }
  const { keep, done, snapshots } = file
  if (
    !isStringList(keep) ||
    !isStringList(done) ||
    !Array.isArray(snapshots) ||
    !snapshots.every(isSnapshot)
  ) {
    throw new ImportError('This data file is damaged, so nothing was imported.')
  }
  return { keep, done, snapshots }
}
