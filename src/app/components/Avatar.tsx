import { avatarHue, avatarInitial } from '@/core'
import { cn } from '@/app/lib/utils'

/** A generated avatar: the username's initial on a colour worked out from the name. No photos are fetched. */
export function Avatar({ username, className }: { username: string; className?: string }) {
  const hue = avatarHue(username)
  return (
    <span
      aria-hidden
      className={cn(
        'font-display grid size-10 shrink-0 place-items-center rounded-full text-base font-semibold select-none',
        className,
      )}
      style={{ background: `oklch(0.42 0.09 ${hue})`, color: `oklch(0.96 0.03 ${hue})` }}
    >
      {avatarInitial(username)}
    </span>
  )
}
