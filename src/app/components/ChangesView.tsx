import { UserMinus, UserPlus } from 'lucide-react'
import { profileUrl, type Changes } from '@/core'
import { formatDate, plural } from '@/app/lib/format'
import { Avatar } from './Avatar'
import { EmptyState } from './EmptyState'
import { ExportDrop } from './ExportDrop'

function NameList({ names, empty }: { names: string[]; empty: string }) {
  if (!names.length) return <p className="text-muted-foreground py-4 text-sm">{empty}</p>
  return (
    <ul className="divide-y">
      {names.map((name) => (
        <li key={name} className="flex items-center gap-3 py-2.5">
          <Avatar username={name} className="size-8 text-sm" />
          <a
            href={profileUrl(name)}
            target="_blank"
            rel="noopener noreferrer"
            className="truncate font-medium hover:underline"
          >
            @{name}
          </a>
        </li>
      ))}
    </ul>
  )
}

export function ChangesView({
  changes,
  onOlderExport,
}: {
  changes: Changes | undefined
  onOlderExport: (files: File[]) => Promise<void>
}) {
  const olderDrop = (
    <ExportDrop compact onFiles={onOlderExport} label="Or compare with an older export you still have" />
  )
  if (!changes) {
    return (
      <div className="space-y-6">
        <EmptyState mood="sad" title="Nothing to compare yet">
          Clout Protector remembers each export you load. Load a fresh one in a week or two and this is where you'll
          see who unfollowed you.
        </EmptyState>
        {olderDrop}
      </div>
    )
  }
  const since = changes.since ? `since ${formatDate(changes.since)}` : 'since your older export'
  return (
    <div className="space-y-6">
      <p className="text-muted-foreground">
        Changes {since}: {plural(changes.unfollowedYou.length, 'unfollow')} and{' '}
        {plural(changes.newFollowers.length, 'new follower')}.
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="bg-card rounded-xl border p-4">
          <h3 className="font-display flex items-center gap-2 text-lg font-semibold">
            <UserMinus className="text-destructive size-5" aria-hidden /> Unfollowed you
          </h3>
          <NameList names={changes.unfollowedYou} empty="Nobody. Your clout is holding." />
        </section>
        <section className="bg-card rounded-xl border p-4">
          <h3 className="font-display flex items-center gap-2 text-lg font-semibold">
            <UserPlus className="text-primary size-5" aria-hidden /> New followers
          </h3>
          <NameList names={changes.newFollowers} empty="No new followers this time." />
        </section>
      </div>
      {olderDrop}
    </div>
  )
}
