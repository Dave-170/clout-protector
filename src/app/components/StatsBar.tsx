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
    <dl className="grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-3">
      {ITEMS.map(({ key, label }) => (
        <div
          key={key}
          className={
            key === 'notFollowingBack'
              ? 'rounded-xl border border-primary/40 bg-primary/10 p-3'
              : 'rounded-xl border bg-card p-3'
          }
        >
          <dt className="text-xs text-muted-foreground sm:text-sm">{label}</dt>
          <dd className="mt-0.5 font-display text-2xl font-bold tabular-nums sm:text-3xl" data-stat={key}>
            {stats[key].toLocaleString('en')}
          </dd>
        </div>
      ))}
    </dl>
  )
}
