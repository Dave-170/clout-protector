import { clear, del, get, set } from 'idb-keyval'
import { EMPTY_DATA, type FollowExport, type SavedData } from '@/core'

// Everything is stored in this browser: IndexedDB for the data, plus one localStorage flag.
// Nothing is sent anywhere.
const SAVED = 'saved-data'
const LATEST = 'latest-export'
const PACE_NOTE = 'pace-note'

export interface Stored {
  saved: SavedData
  /** The most recent export, with follow dates, so the lists show up again on the next visit. */
  latest?: { data: FollowExport; takenAt: number; recentOnly?: boolean }
}

/** How long to wait for saved data. IndexedDB can stall, for example while another tab deletes it. */
const LOAD_TIMEOUT_MS = 5000

export async function loadStored(): Promise<Stored> {
  const load = Promise.all([get<SavedData>(SAVED), get<Stored['latest']>(LATEST)])
  const stalled = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error('Saved data took too long to load')), LOAD_TIMEOUT_MS),
  )
  const [saved, latest] = await Promise.race([load, stalled])
  return { saved: saved ?? EMPTY_DATA, latest }
}

export const storeSaved = (saved: SavedData) => set(SAVED, saved)
export const storeLatest = (latest: NonNullable<Stored['latest']>) => set(LATEST, latest)
export const clearLatest = () => del(LATEST)

export const isPaceNoteDismissed = () => localStorage.getItem(PACE_NOTE) === 'dismissed'
export const dismissPaceNote = () => localStorage.setItem(PACE_NOTE, 'dismissed')

export async function deleteEverything() {
  localStorage.removeItem(PACE_NOTE)
  await clear()
}
