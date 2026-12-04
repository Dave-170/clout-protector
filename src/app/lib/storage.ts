import { clear, get, set } from 'idb-keyval'
import { EMPTY_DATA, type FollowExport, type SavedData } from '@/core'

// Everything lives in this browser's IndexedDB. Nothing is sent anywhere.
const SAVED = 'saved-data'
const LATEST = 'latest-export'

export interface Stored {
  saved: SavedData
  /** The most recent export, with follow dates, so the lists show up again on the next visit. */
  latest?: { data: FollowExport; takenAt: number }
}

export async function loadStored(): Promise<Stored> {
  const [saved, latest] = await Promise.all([get<SavedData>(SAVED), get<Stored['latest']>(LATEST)])
  return { saved: saved ?? EMPTY_DATA, latest }
}

export const storeSaved = (saved: SavedData) => set(SAVED, saved)
export const storeLatest = (latest: NonNullable<Stored['latest']>) => set(LATEST, latest)
export const deleteEverything = () => clear()
