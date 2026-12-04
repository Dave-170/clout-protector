import { ExportError, ImportError } from '@/core'

/** Turns any failure into a sentence the user can act on. */
export function errorMessage(error: unknown) {
  if (error instanceof ExportError || error instanceof ImportError) return error.message
  return "Something went wrong reading those files. Make sure it's the zip Instagram sent you."
}
