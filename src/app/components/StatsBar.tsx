import { cn } from '@/app/lib/utils'
import type { Analysis } from '@/core'

const ITEMS: { key: keyof Analysis['stats']; label: string }[] = [
  { key: 'followers', label: 'Followers' },
  { key: 'following', label: 'Following' },
  { key: 'mutuals', label: 'Mutuals' },
  { key: 'notFollowingBack', label: "Don't follow back" },
  { key: 'fans', label: 'Fans' },
]

export function StatsBar({ stats }: { stats: Analysis['stats'] }) {
  return (
    <dl className="grid grid-cols-6 gap-2 sm:grid-cols-5 sm:gap-3">
      {ITEMS.map(({ key, label }, i) => (
        <div
          key={key}
          // On phones: three cards on the first row, two wider ones on the second.
          className={cn(
            'animate-in rounded-xl border p-3 animation-duration-500 fade-in-0 fill-mode-backwards slide-in-from-bottom-2 sm:col-span-1',
            i < 3 ? 'col-span-2' : 'col-span-3',
            key === 'notFollowingBack' ? 'border-primary/40 bg-primary/10' : 'bg-card',
          )}
          style={{ animationDelay: `${120 + i * 50}ms` }}
        >
          <dt className="text-xs text-muted-foreground sm:text-sm">{label}</dt>
          <dd className="mt-0.5 font-display text-2xl font-bold tabular-nums sm:text-3xl" data-stat={key}>
            {/* Keyed by value, so a change (keeping someone, say) gives the number a small pop. */}
            <span
              key={stats[key]}
              className="inline-block animate-in animation-duration-300 fade-in-50 zoom-in-90"
            >
              {stats[key].toLocaleString('en')}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  )
}
