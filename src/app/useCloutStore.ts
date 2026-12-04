import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  compareWithPrevious,
  createDemoAccount,
  EMPTY_DATA,
  exportState,
  importState,
  readExport,
  recordExport,
  toSnapshot,
  type Changes,
  type FollowExport,
  type SavedData,
} from '@/core'
import { deleteEverything, loadStored, storeLatest, storeSaved } from './lib/storage'

/** The export on screen. */
export interface Session {
  data: FollowExport
  /** When Instagram made the export. */
  takenAt: number
  /** Demo sessions live in memory only and never touch saved data. */
  demo: boolean
}

type Status = 'loading' | 'welcome' | 'ready'

/** What happened to a loaded export: it's now on screen, or it was older and went into the history. */
export type LoadResult = 'current' | 'older'

const toggle = (list: string[], name: string) =>
  list.includes(name) ? list.filter((n) => n !== name) : [...list, name]

export function useCloutStore() {
  const [status, setStatus] = useState<Status>('loading')
  const [session, setSession] = useState<Session>()
  const [realSession, setRealSession] = useState<Session>()
  const [saved, setSaved] = useState<SavedData>(EMPTY_DATA)
  const [demoSaved, setDemoSaved] = useState<SavedData>(EMPTY_DATA)
  // Latest saved data, so actions can work out the next value and store it outside React's updaters.
  const savedRef = useRef(saved)

  const commitSaved = useCallback((next: SavedData) => {
    savedRef.current = next
    setSaved(next)
    void storeSaved(next)
  }, [])

  useEffect(() => {
    loadStored()
      .then(({ saved, latest }) => {
        savedRef.current = saved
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
      else commitSaved(change(savedRef.current))
    },
    [demo, commitSaved],
  )

  /**
   * Loads a real export. The newest export goes on screen; an older one is only added to the history,
   * so the Changes tab can compare against it.
   */
  const loadExport = useCallback(
    async (files: File[]): Promise<LoadResult> => {
      const { exportedAt, ...data } = await readExport(files)
      commitSaved(recordExport(savedRef.current, toSnapshot(data, exportedAt)))
      if (realSession && exportedAt < realSession.takenAt) return 'older'
      const real = { data, takenAt: exportedAt, demo: false }
      await storeLatest({ data, takenAt: exportedAt })
      setSession(real)
      setRealSession(real)
      setStatus('ready')
      return 'current'
    },
    [commitSaved, realSession],
  )

  const startDemo = useCallback(() => {
    const account = createDemoAccount()
    setDemoSaved({
      keep: [],
      done: [],
      snapshots: [account.previous, toSnapshot(account.export, account.takenAt)],
    })
    setSession({ data: account.export, takenAt: account.takenAt, demo: true })
    setStatus('ready')
  }, [])

  const exitDemo = useCallback(() => {
    setSession(realSession)
    setStatus(realSession ? 'ready' : 'welcome')
  }, [realSession])

  /** Replaces the saved keep list, ticks and past exports with the ones in the file. */
  const importData = useCallback((text: string) => commitSaved(importState(text)), [commitSaved])

  const deleteAll = useCallback(async () => {
    await deleteEverything()
    savedRef.current = EMPTY_DATA
    setSaved(EMPTY_DATA)
    setDemoSaved(EMPTY_DATA)
    setSession(undefined)
    setRealSession(undefined)
    setStatus('welcome')
  }, [])

  const changes: Changes | undefined = useMemo(
    () => session && compareWithPrevious(active.snapshots, toSnapshot(session.data, session.takenAt)),
    [session, active.snapshots],
  )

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
    exportData: () => exportState(saved),
    importData,
    deleteAll,
  }
}

export type CloutStore = ReturnType<typeof useCloutStore>
