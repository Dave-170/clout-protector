import { Download, History, Trash2, Upload, X } from 'lucide-react'
import { useRef } from 'react'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/app/components/ui/alert-dialog'
import { Button } from '@/app/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/app/components/ui/dialog'
import type { Snapshot } from '@/core'
import { errorMessage } from '@/app/lib/errors'
import { formatDate, plural } from '@/app/lib/format'
import { NotAffiliated, PrivacyNote } from './PrivacyNote'

export function SettingsDialog({
  open,
  onOpenChange,
  exportData,
  importData,
  deleteAll,
  history,
  onScreenExport,
  forgetExport,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  exportData: () => string
  importData: (text: string) => void
  deleteAll: () => Promise<void>
  /** Past exports, oldest first. */
  history: Snapshot[]
  onScreenExport: number | undefined
  forgetExport: (takenAt: number) => Promise<void>
}) {
  const fileInput = useRef<HTMLInputElement>(null)

  function download() {
    const blob = new Blob([exportData()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = Object.assign(document.createElement('a'), {
      href: url,
      download: `clout-protector-data-${new Date().toISOString().slice(0, 10)}.json`,
    })
    a.click()
    URL.revokeObjectURL(url)
  }

  async function upload(file: File | undefined) {
    if (!file) return
    try {
      importData(await file.text())
      toast.success('Data imported. Your keep list, ticks and past exports were replaced.')
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Settings</DialogTitle>
          <DialogDescription>
            Move your data to another device, manage past exports, or wipe it all from this one.
          </DialogDescription>
        </DialogHeader>

        <section className="space-y-3">
          <div className="flex flex-col gap-1">
            <Button variant="secondary" size="lg" onClick={download} className="justify-start">
              <Download aria-hidden /> Export my data
            </Button>
            <p className="text-xs text-muted-foreground">
              Saves your keep list, ticks and past exports as a file. It doesn't include the export itself.
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <Button
              variant="secondary"
              size="lg"
              onClick={() => fileInput.current?.click()}
              className="justify-start"
            >
              <Upload aria-hidden /> Import my data
            </Button>
            <p className="text-xs text-muted-foreground">
              Replaces what's saved on this device with the file's contents.
            </p>
            <input
              ref={fileInput}
              type="file"
              accept=".json,application/json"
              className="sr-only"
              tabIndex={-1}
              aria-label="Clout Protector data file"
              onChange={(e) => {
                void upload(e.target.files?.[0])
                e.target.value = ''
              }}
            />
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="lg" className="w-full justify-start">
                <Trash2 aria-hidden /> Delete all my data
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete everything from this device?</AlertDialogTitle>
                <AlertDialogDescription>
                  This removes your loaded export, keep list, ticks and past exports. It can't be undone, so
                  export your data first if you might want it back.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive-strong text-white hover:bg-destructive-strong/90"
                  onClick={() => {
                    deleteAll()
                      .then(() => {
                        onOpenChange(false)
                        toast.success('All data deleted from this device.')
                      })
                      .catch(() =>
                        toast.error(
                          "Couldn't delete everything. Close other Clout Protector tabs and try again.",
                        ),
                      )
                  }}
                >
                  Delete everything
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </section>

        <ExportHistory history={history} onScreen={onScreenExport} forget={forgetExport} />

        <PrivacyNote />
        <NotAffiliated />
      </DialogContent>
    </Dialog>
  )
}

/** Every export remembered on this device, newest first, each removable on its own. */
function ExportHistory({
  history,
  onScreen,
  forget,
}: {
  history: Snapshot[]
  onScreen: number | undefined
  forget: (takenAt: number) => Promise<void>
}) {
  return (
    <section aria-labelledby="history-heading" className="rounded-xl border bg-card p-5">
      <h2 id="history-heading" className="flex items-center gap-2 font-semibold">
        <History className="size-5 text-primary" aria-hidden /> Export history
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        The Changes tab compares exports in this list. Remove one that was loaded by mistake or is missing
        people.
      </p>
      {history.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">No exports saved yet.</p>
      ) : (
        <ul className="mt-3 divide-y" aria-label="Saved exports">
          {[...history].reverse().map((snapshot) => {
            const date = formatDate(snapshot.takenAt)
            return (
              <li key={snapshot.takenAt} className="flex items-center gap-3 py-2.5">
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-medium">
                    {date}
                    {snapshot.takenAt === onScreen && (
                      <span className="ml-2 rounded-full bg-primary/15 px-2 py-0.5 text-xs text-primary">
                        On screen
                      </span>
                    )}
                  </p>
                  <p className="text-muted-foreground">
                    {plural(snapshot.followers.length, 'follower')},{' '}
                    {snapshot.following.length.toLocaleString('en')} following
                  </p>
                </div>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" aria-label={`Remove the export from ${date}`}>
                      <X aria-hidden />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Remove the export from {date}?</AlertDialogTitle>
                      <AlertDialogDescription>
                        {snapshot.takenAt === onScreen
                          ? "It's the one on screen, so the next newest export takes its place, without follow dates. "
                          : ''}
                        Your keep list and ticks stay. To get it back, load the zip again.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => {
                          forget(snapshot.takenAt)
                            .then(() => toast.success(`Export from ${date} removed.`))
                            .catch(() => toast.error("Couldn't remove that export. Try again."))
                        }}
                      >
                        Remove
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
