import { cn } from '@/app/lib/utils'

export type Mood = 'sad' | 'happy' | 'shocked'

const MOUTHS: Record<Mood, React.ReactNode> = {
  sad: <ellipse cx="70" cy="64" rx="3" ry="4" fill="#0b0d0c" />,
  shocked: <ellipse cx="70" cy="66" rx="5" ry="7" fill="#0b0d0c" />,
  happy: (
    <path d="M62 61 Q70 71 78 61" stroke="#0b0d0c" strokeWidth="3.5" fill="none" strokeLinecap="round" />
  ),
}

/**
 * The ghost behind the velvet rope: someone who doesn't follow back, kept out of your VIP list.
 * Drawn on a 140 × 140 grid. `tile` adds the dark rounded square used for the app icon.
 */
export function Mascot({
  mood = 'sad',
  tile = false,
  className,
  title,
}: {
  mood?: Mood
  tile?: boolean
  className?: string
  title?: string
}) {
  return (
    <svg
      viewBox="0 0 140 140"
      className={cn('shrink-0', className)}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      {tile && <rect width="140" height="140" rx="28" fill="#141816" />}
      <path
        d="M48 102 L48 48 Q48 22 70 22 Q92 22 92 48 L92 102 Q86 96 81 102 Q75 108 70 102 Q65 96 59 102 Q53 108 48 102 Z"
        fill="#e8ece9"
      />
      <ellipse cx="62" cy="48" rx="4" ry="6" fill="#0b0d0c" />
      <ellipse cx="78" cy="48" rx="4" ry="6" fill="#0b0d0c" />
      {MOUTHS[mood]}
      <g fill="#c9d1cb">
        <rect x="19" y="64" width="6" height="62" />
        <circle cx="22" cy="60" r="6" />
        <ellipse cx="22" cy="126" rx="12" ry="3.5" />
        <rect x="115" y="64" width="6" height="62" />
        <circle cx="118" cy="60" r="6" />
        <ellipse cx="118" cy="126" rx="12" ry="3.5" />
      </g>
      <path d="M25 68 Q70 112 115 68" stroke="#34d17a" strokeWidth="7" fill="none" strokeLinecap="round" />
    </svg>
  )
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-2', className)}>
      <Mascot tile className="size-8" />
      <span className="font-display text-lg font-semibold tracking-tight">Clout Protector</span>
    </span>
  )
}
