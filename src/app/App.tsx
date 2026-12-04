import { Code, FolderUp, Settings } from 'lucide-react'
import { lazy, Suspense, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/app/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/app/components/ui/dialog'
import { ExportDrop } from './components/ExportDrop'
import { ExportGuide } from './components/ExportGuide'
import { Mascot, Wordmark } from './components/Logo'
import { NotAffiliated } from './components/PrivacyNote'
import { REPO_URL } from './lib/links'
import { ProfileLinksContext } from './lib/profileLinks'
import { SettingsDialog } from './components/SettingsDialog'
import { Welcome } from './components/Welcome'
import { useCloutStore } from './useCloutStore'

// The dashboard (lists, review mode, analysis) loads only once there's data to show.
const Dashboard = lazy(() => import('./components/Dashboard').then((m) => ({ default: m.Dashboard })))

export function App() {
  const store = useCloutStore()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [loadOpen, setLoadOpen] = useState(false)
  const { session, status } = store

  // Each newly shown screen starts at the top, rather than wherever the last one was scrolled.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [status, session?.takenAt, session?.demo])

  async function loadExport(files: File[]) {
    const result = await store.loadExport(files)
    setLoadOpen(false)
    toast.success(
      result === 'older'
        ? 'That export is older than the one on screen, so it was added to your history.'
        : 'Export loaded.',
    )
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 sm:px-6">
          <a href={import.meta.env.BASE_URL} className="rounded-md" aria-label="Clout Protector home">
            <Wordmark />
          </a>
          <div className="ml-auto flex items-center gap-2">
            {status === 'ready' && (
              <Button variant="ghost" className="h-11 min-w-11 sm:h-10" onClick={() => setLoadOpen(true)}>
                <FolderUp aria-hidden />
                <span className="hidden sm:inline">Load new export</span>
                <span className="sr-only sm:hidden">Load new export</span>
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon-lg"
              className="size-11 sm:size-10"
              aria-label="Settings"
              onClick={() => setSettingsOpen(true)}
            >
              <Settings aria-hidden />
            </Button>
          </div>
        </div>
        {session?.demo && (
          <div className="border-t border-primary/30 bg-primary/15">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 px-4 py-1.5 text-sm sm:px-6">
              <span>
                <strong>Demo mode.</strong> This is a made-up account. Nothing you do here is saved.
              </span>
              <Button variant="link" className="h-auto px-0 py-1" onClick={store.exitDemo}>
                {store.hasRealData ? 'Back to my data' : 'Use my own export'}
              </Button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <ProfileLinksContext value={!session?.demo}>
          {status === 'loading' && (
            <div className="grid min-h-[60dvh] place-items-center" aria-busy="true">
              <Mascot className="size-20 animate-pulse" />
            </div>
          )}
          {status === 'welcome' && <Welcome onFiles={loadExport} onDemo={store.startDemo} />}
          {status === 'ready' && session && (
            <Suspense fallback={<div className="min-h-[60dvh]" aria-busy="true" />}>
              <Dashboard key={session.takenAt} session={session} store={store} />
            </Suspense>
          )}
        </ProfileLinksContext>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <NotAffiliated />
          <a
            href={REPO_URL}
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <Code className="size-4" aria-hidden /> Open source on GitHub
          </a>
        </div>
      </footer>

      <Dialog open={loadOpen} onOpenChange={setLoadOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Load a new export</DialogTitle>
            <DialogDescription>
              Clout Protector remembers your last export, so the Changes tab can show who unfollowed you
              since.
            </DialogDescription>
          </DialogHeader>
          <ExportDrop compact onFiles={loadExport} />
          <ExportGuide />
        </DialogContent>
      </Dialog>

      <SettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        exportData={store.exportData}
        importData={store.importData}
        deleteAll={store.deleteAll}
        history={store.history}
        onScreenExport={store.onScreenExport}
        forgetExport={store.forgetExport}
      />
    </div>
  )
}
