import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  compareSnapshots,
  createDemoAccount,
  EMPTY_DATA,
  exportState,
  importState,
  readExport,
  sameAccounts,
  toSnapshot,
  type Changes,
  type FollowExport,
  type SavedData,
  type Snapshot,
} from '@/core'
import { deleteEverything, loadStored, storeLatest, storeSaved } from './lib/storage'

/** How many past exports to remember for comparisons. */
const MAX_SNAPSHOTS = 12

export interface Session {
  data: FollowExport
  takenAt: number
  /** Demo sessions live in memory only and never touch saved data. */
  demo: boolean
}

type Status = 'loading' | 'welcome' | 'ready'

/** Adds a new export to the saved data: remembers it, and forgets ticks on accounts no longer followed. */
function withExport(saved: SavedData, data: FollowExport, takenAt: number): SavedData {
  const snapshot = toSnapshot(data, takenAt)
  const last = saved.snapshots.at(-1)
  const snapshots =
    last && sameAccounts(last, snapshot)
      ? saved.snapshots
      : [...saved.snapshots, snapshot].slice(-MAX_SNAPSHOTS)
  const stillFollowing = new Set(snapshot.following)
  return { ...saved, snapshots, done: saved.done.filter((name) => stillFollowing.has(name)) }
}

const toggle = (list: string[], name: string) =>
  list.includes(name) ? list.filter((n) => n !== name) : [...list, name]

export function useCloutStore() {
  const [status, setStatus] = useState<Status>('loading')
  const [session, setSession] = useState<Session>()
  const [realSession, setRealSession] = useState<Session>()
  const [saved, setSaved] = useState<SavedData>(EMPTY_DATA)
  const [demoSaved, setDemoSaved] = useState<SavedData>(EMPTY_DATA)
  /** An older export loaded by hand, compared against the current one without being saved. */
  const [olderSnapshot, setOlderSnapshot] = useState<Snapshot>()

  useEffect(() => {
    loadStored()
      .then(({ saved, latest }) => {
        setSaved(saved)
        if (latest) {
          const real = { ...latest, demo: false }
          setSession(real)
          setRealSession(real)
          setStatus('ready')
        } else setStatus('welcome')
      })
      .catch(() => setStatus('welcome'))
  }, [])

  const demo = session?.demo ?? false
  const active = demo ? demoSaved : saved

  const updateActive = useCallback(
    (change: (s: SavedData) => SavedData) => {
      if (demo) setDemoSaved(change)
      else
        setSaved((current) => {
          const next = change(current)
          void storeSaved(next)
          return next
        })
    },
    [demo],
  )

  const loadExport = useCallback(async (files: File[]) => {
    const data = await readExport(files)
    const takenAt = Date.now()
    const real = { data, takenAt, demo: false }
    setSaved((current) => {
      const next = withExport(current, data, takenAt)
      void storeSaved(next)
      return next
    })
    await storeLatest({ data, takenAt })
    setOlderSnapshot(undefined)
    setSession(real)
    setRealSession(real)
    setStatus('ready')
  }, [])

  const startDemo = useCallback(() => {
    const account = createDemoAccount()
    setDemoSaved({
      keep: [],
      done: [],
      snapshots: [account.previous, toSnapshot(account.export, account.takenAt)],
    })
    setOlderSnapshot(undefined)
    setSession({ data: account.export, takenAt: account.takenAt, demo: true })
    setStatus('ready')
  }, [])

  const exitDemo = useCallback(() => {
    setSession(realSession)
    setOlderSnapshot(undefined)
    setStatus(realSession ? 'ready' : 'welcome')
  }, [realSession])

  const compareWithOlder = useCallback(async (files: File[]) => {
    const data = await readExport(files)
    setOlderSnapshot(toSnapshot(data, 0))
  }, [])

  /** Replaces the saved keep list, ticks and past exports with the ones in the file. */
  const importData = useCallback((text: string) => {
    const imported = importState(text)
    setSaved(imported)
    void storeSaved(imported)
  }, [])

  const deleteAll = useCallback(async () => {
    await deleteEverything()
    setSaved(EMPTY_DATA)
    setDemoSaved(EMPTY_DATA)
    setSession(undefined)
    setRealSession(undefined)
    setOlderSnapshot(undefined)
    setStatus('welcome')
  }, [])

  const changes: Changes | undefined = useMemo(() => {
    const current = session && toSnapshot(session.data, session.takenAt)
    if (!current) return undefined
    if (olderSnapshot) return compareSnapshots(olderSnapshot, current)
    const snapshots = active.snapshots
    const latestIndex = snapshots.findLastIndex((s) => sameAccounts(s, current))
    const before = latestIndex > 0 ? snapshots[latestIndex - 1] : undefined
    return before && compareSnapshots(before, current)
  }, [session, active.snapshots, olderSnapshot])

  return {
    status,
    session,
    hasRealData: !!realSession,
    userState: active,
    changes,
    toggleKeep: (name: string) =>
      updateActive((s) => ({ ...s, keep: toggle(s.keep, name), done: s.done.filter((n) => n !== name) })),
    toggleDone: (name: string) => updateActive((s) => ({ ...s, done: toggle(s.done, name) })),
    loadExport,
    startDemo,
    exitDemo,
    compareWithOlder,
    exportData: () => exportState(saved),
    importData,
    deleteAll,
  }
}

export type CloutStore = ReturnType<typeof useCloutStore>
