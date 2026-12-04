import type { UserState } from './analyze'
import type { Snapshot } from './snapshots'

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
    throw new ImportError("This isn't a Clout Protector data file. Choose a file made with Export my data.")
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
