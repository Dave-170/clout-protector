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
              ? 'border-primary/40 bg-primary/10 rounded-xl border p-3'
              : 'bg-card rounded-xl border p-3'
          }
        >
          <dt className="text-muted-foreground text-xs sm:text-sm">{label}</dt>
          <dd className="font-display mt-0.5 text-2xl font-bold tabular-nums sm:text-3xl" data-stat={key}>
            {stats[key].toLocaleString('en')}
          </dd>
        </div>
      ))}
    </dl>
  )
}
