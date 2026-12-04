import { animate } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { cn } from '@/app/lib/utils'
import type { Analysis } from '@/core'
import { StatArt, type StatKey } from './StatArt'

const ITEMS: { key: StatKey; label: string }[] = [
  { key: 'followers', label: 'Followers' },
  { key: 'following', label: 'Following' },
  { key: 'mutuals', label: 'Mutuals' },
  { key: 'notFollowingBack', label: "Don't follow back" },
  { key: 'fans', label: 'Fans' },
]

/** Counts up to the value when the card appears, and to each new value after that. */
function CountUp({ value }: { value: number }) {
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [shown, setShown] = useState(0)
  const current = useRef(0)

  useEffect(() => {
    if (still) return
    const controls = animate(current.current, value, {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        current.current = v
        setShown(Math.round(v))
      },
    })
    return () => controls.stop()
  }, [still, value])

  const number = still ? value : shown
  // data-counting lets the screenshot script wait for the final number.
  return <span data-counting={number !== value || undefined}>{number.toLocaleString('en')}</span>
}

/** The joke under each number, which changes with the count. */
function statCaption(stat: StatKey, count: number): string {
  switch (stat) {
    case 'followers':
      return count === 0 ? 'Just you and the void' : count === 1 ? 'An audience of one' : 'In your corner'
    case 'following':
      return count === 0 ? 'An empty guest list' : 'Your guest list'
    case 'mutuals':
      return count === 0 ? 'No mutuals. Oof.' : count === 1 ? 'Your ride-or-die' : 'The real ones'
    case 'notFollowingBack':
      return count === 0 ? 'Ghost-free. Rare.' : 'Ghosting you'
    case 'fans':
      return count === 0
        ? 'No secret admirers yet'
        : count === 1
          ? 'Your secret admirer'
          : 'Your secret admirers'
  }
}

export function StatsBar({ stats }: { stats: Analysis['stats'] }) {
  return (
    <dl className="grid grid-cols-6 gap-2 sm:grid-cols-5 sm:gap-3">
      {ITEMS.map(({ key, label }, i) => (
        <div
          key={key}
          // On phones: three cards on the first row, two wider ones on the second.
          className={cn(
            'group animate-in rounded-xl border p-3 transition-colors animation-duration-500 fade-in-0 fill-mode-backwards slide-in-from-bottom-2 hover:border-primary/40 sm:col-span-1 sm:p-4',
            i < 3 ? 'col-span-2' : 'col-span-3',
            key === 'notFollowingBack' ? 'border-primary/40 bg-primary/10' : 'bg-card',
          )}
          style={{ animationDelay: `${120 + i * 50}ms`, '--cp-base': `${450 + i * 110}ms` } as CSSProperties}
        >
          <dt className="text-xs text-muted-foreground sm:text-sm">
            <StatArt stat={key} className="mb-1.5 h-10 w-auto sm:h-14" />
            {label}
          </dt>
          <dd className="mt-0.5 font-display text-2xl font-bold tabular-nums sm:text-3xl" data-stat={key}>
            <CountUp value={stats[key]} />
          </dd>
          <dd className="mt-0.5 text-[11px] leading-snug text-balance text-muted-foreground sm:text-xs">
            {statCaption(key, stats[key])}
          </dd>
        </div>
      ))}
    </dl>
  )
}
