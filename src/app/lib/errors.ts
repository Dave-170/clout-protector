/** Turns any failure into a sentence the user can act on. */
export function errorMessage(error: unknown) {
  if (error instanceof Error && (error.name === 'ExportError' || error.name === 'ImportError'))
    return error.message
  return "Something went wrong reading those files. Make sure it's the zip Instagram sent you."
}
