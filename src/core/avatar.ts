/** First letter or digit of a username, for its generated avatar. */
export function avatarInitial(username: string): string {
  return (/[a-z0-9]/i.exec(username)?.[0] ?? '?').toUpperCase()
}

/** A stable hue (0–359) worked out from the username, so each person keeps the same colour. */
export function avatarHue(username: string): number {
  let hash = 2166136261
  for (const char of username) {
    hash ^= char.codePointAt(0) ?? 0
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0) % 360
}
