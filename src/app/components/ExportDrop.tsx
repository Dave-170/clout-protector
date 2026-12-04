import { FileArchive, Loader2, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { ExportError } from '@/core'
import { Button } from '@/app/components/ui/button'
import { errorMessage } from '@/app/lib/errors'
import { cn } from '@/app/lib/utils'

/**
 * Where the export goes in: drop the zip, or pick it. Picking the loose JSON or HTML files also works.
 */
export function ExportDrop({
  onFiles,
  compact = false,
  label = 'Drop your Instagram export here',
}: {
  onFiles: (files: File[]) => Promise<void>
  compact?: boolean
  label?: string
}) {
  const input = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()

  async function handle(files: File[]) {
    if (!files.length) return
    setBusy(true)
    setError(undefined)
    try {
      await onFiles(files)
    } catch (e) {
      setError(errorMessage(e))
      if (!(e instanceof ExportError)) console.error(e)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          void handle([...e.dataTransfer.files])
        }}
        className={cn(
          'flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed text-center transition-colors',
          compact ? 'p-5' : 'px-6 py-10',
          dragging ? 'border-primary bg-primary/10' : 'border-border bg-card/60',
        )}
      >
        {busy ? (
          <Loader2 className="size-8 animate-spin text-primary" aria-hidden />
        ) : (
          <FileArchive className="size-8 text-primary" aria-hidden />
        )}
        <p className="font-medium">{busy ? 'Reading your export…' : label}</p>
        <p className="text-sm text-muted-foreground">
          The zip as Instagram sent it, or its JSON or HTML files.
        </p>
        <Button onClick={() => input.current?.click()} disabled={busy} size={compact ? 'default' : 'lg'}>
          <Upload aria-hidden /> Choose file
        </Button>
        <input
          ref={input}
          type="file"
          multiple
          accept=".zip,.json,.html,application/zip,application/json,text/html"
          className="sr-only"
          tabIndex={-1}
          aria-label="Instagram export file"
          data-testid="export-input"
          onChange={(e) => {
            void handle([...(e.target.files ?? [])])
            e.target.value = ''
          }}
        />
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
