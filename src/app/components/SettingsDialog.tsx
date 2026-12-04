import { Download, Trash2, Upload } from 'lucide-react'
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
import { errorMessage } from '@/app/lib/errors'
import { NotAffiliated, PrivacyNote } from './PrivacyNote'

export function SettingsDialog({
  open,
  onOpenChange,
  exportData,
  importData,
  deleteAll,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  exportData: () => string
  importData: (text: string) => void
  deleteAll: () => Promise<void>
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
          <DialogDescription>Move your data to another device, or wipe it from this one.</DialogDescription>
        </DialogHeader>

        <section className="space-y-3">
          <div className="flex flex-col gap-1">
            <Button variant="secondary" onClick={download} className="justify-start">
              <Download aria-hidden /> Export my data
            </Button>
            <p className="text-xs text-muted-foreground">
              Saves your keep list, ticks and past exports as a file. It doesn't include the export itself.
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <Button variant="secondary" onClick={() => fileInput.current?.click()} className="justify-start">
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
              <Button variant="destructive" className="w-full justify-start">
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
                    void deleteAll().then(() => {
                      onOpenChange(false)
                      toast.success('All data deleted from this device.')
                    })
                  }}
                >
                  Delete everything
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </section>

        <PrivacyNote />
        <NotAffiliated />
      </DialogContent>
    </Dialog>
  )
}
