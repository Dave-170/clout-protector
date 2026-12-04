import { clear, get, set } from 'idb-keyval'
import { EMPTY_DATA, type FollowExport, type SavedData } from '@/core'

// Everything is stored in this browser: IndexedDB for the data, plus one localStorage flag.
// Nothing is sent anywhere.
const SAVED = 'saved-data'
const LATEST = 'latest-export'
const PACE_NOTE = 'pace-note'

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

export const isPaceNoteDismissed = () => localStorage.getItem(PACE_NOTE) === 'dismissed'
export const dismissPaceNote = () => localStorage.setItem(PACE_NOTE, 'dismissed')

export async function deleteEverything() {
  localStorage.removeItem(PACE_NOTE)
  await clear()
}
