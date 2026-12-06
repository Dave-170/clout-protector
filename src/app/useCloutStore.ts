import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import {
  compareWithPrevious,
  createDemoAccount,
  EMPTY_DATA,
  exportState,
  importState,
  MAX_SNAPSHOTS,
  readExport,
  recordExport,
  removeExport,
  toSnapshot,
  type Changes,
  type FollowExport,
  type SavedData,
  type Snapshot,
} from '@/core'
import { clearLatest, deleteEverything, loadStored, storeLatest, storeSaved } from './lib/storage'

/** The export on screen. */
export interface Session {
  data: FollowExport
  /** When Instagram made the export. */
  takenAt: number
  /** Demo sessions live in memory only and never touch saved data. */
  demo: boolean
  /** Every follow in it is from the last year, as a short date range gives. */
  recentOnly?: boolean
}

type Status = 'loading' | 'welcome' | 'ready'

/** What happened to a loaded export: it's now on screen, or it was older and went into the history. */
/**
 * What loading an export did. An older export only joins the history: `compared` when Changes now
 * compares against it, `history` when a newer past export sits between it and the one on screen.
 */
export type LoadResult =
  | { kind: 'current' }
  | { kind: 'compared' }
  | { kind: 'history'; comparedWith: number }
  | { kind: 'duplicate' }
  | { kind: 'too-old' }

const toggle = (list: string[], name: string) =>
  list.includes(name) ? list.filter((n) => n !== name) : [...list, name]

/** Saving can fail in private browsing or when the disk is full. The app still works; say so. */
function warnNotSaved() {
  toast.error(
    "Couldn't save on this device, so this won't be here next visit. Private browsing or a full disk can cause this.",
    { id: 'not-saved' },
  )
}

/** A past export as a session. History keeps only usernames, so follow dates are unknown. */
const snapshotSession = (snapshot: Snapshot): Session => ({
  data: {
    followers: snapshot.followers.map((username) => ({ username })),
    following: snapshot.following.map((username) => ({ username })),
  },
  takenAt: snapshot.takenAt,
  demo: false,
})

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
    storeSaved(next).catch(warnNotSaved)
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
      .catch(() => {
        setStatus('welcome')
        toast.error("Couldn't open your saved data. Close other Clout Protector tabs and reload.", {
          id: 'not-loaded',
        })
      })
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
      const { exportedAt, recentOnly, ...data } = await readExport(files)
      const before = savedRef.current
      const next = recordExport(before, toSnapshot(data, exportedAt))
      commitSaved(next)
      if (realSession && exportedAt < realSession.takenAt) {
        // An unchanged history means the export was a repeat, or older than everything a full history keeps.
        const unchanged =
          next.snapshots.length === before.snapshots.length &&
          next.snapshots.every((s, i) => s === before.snapshots[i])
        if (unchanged) {
          // History is in date order, so the first entry is the oldest kept.
          const oldest = before.snapshots[0]?.takenAt ?? -Infinity
          const full = before.snapshots.length >= MAX_SNAPSHOTS
          return { kind: full && exportedAt < oldest ? 'too-old' : 'duplicate' }
        }
        const comparedWith = next.snapshots.filter((s) => s.takenAt < realSession.takenAt).at(-1)?.takenAt
        return comparedWith === exportedAt || comparedWith === undefined
          ? { kind: 'compared' }
          : { kind: 'history', comparedWith }
      }
      const real: Session = { data, takenAt: exportedAt, demo: false, recentOnly }
      await storeLatest({ data, takenAt: exportedAt, recentOnly }).catch(warnNotSaved)
      setSession(real)
      setRealSession(real)
      setStatus('ready')
      return { kind: 'current' }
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

  /**
   * Forgets one past export. If it's the one on screen, the newest export left takes its place
   * (without follow dates, which history doesn't keep), or the app starts over when none is left.
   */
  const forgetExport = useCallback(
    async (takenAt: number) => {
      const next = removeExport(savedRef.current, takenAt)
      commitSaved(next)
      if (realSession?.takenAt !== takenAt) return
      const newest = next.snapshots.at(-1)
      const replacement = newest && snapshotSession(newest)
      if (replacement) await storeLatest(replacement).catch(warnNotSaved)
      else await clearLatest().catch(warnNotSaved)
      setRealSession(replacement)
      if (!demo) {
        setSession(replacement)
        setStatus(replacement ? 'ready' : 'welcome')
      }
    },
    [commitSaved, realSession, demo],
  )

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
    /** Past exports, oldest first. Always the real ones, even in demo mode. */
    history: saved.snapshots,
    onScreenExport: realSession?.takenAt,
    forgetExport,
    exportData: () => exportState(saved),
    importData,
    deleteAll,
  }
}

export type CloutStore = ReturnType<typeof useCloutStore>
