import { ExportError, ImportError } from '@/core'

/** Turns any failure into a sentence the user can act on. */
export function errorMessage(error: unknown) {
  if (error instanceof ExportError || error instanceof ImportError) return error.message
  return 'Something went wrong reading those files. Try the zip Instagram sent you, or the folder it unzipped to.'
}
