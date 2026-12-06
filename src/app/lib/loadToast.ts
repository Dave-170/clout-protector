import { toast } from 'sonner'
import { MAX_SNAPSHOTS } from '@/core'
import type { LoadResult } from '@/app/useCloutStore'
import { formatDate } from './format'

/** Tells the user what loading an export did. `current` is the wording for an export that went on screen. */
export function showLoadToast(result: LoadResult, current: string) {
  switch (result.kind) {
    case 'current':
      return toast.success(current)
    case 'compared':
      return toast.success('Older export added. Changes now compares against it.')
    case 'history':
      return toast.success(
        `Older export added to your history. Changes still compares against ${formatDate(result.comparedWith)}, the newest export before the one on screen.`,
      )
    case 'duplicate':
      return toast(
        'That export has the same followers and following as one already in your history, so nothing changed.',
      )
    case 'too-old':
      return toast(
        `That export is older than everything in your history, which keeps the newest ${MAX_SNAPSHOTS} exports, so it wasn't added.`,
      )
  }
}
