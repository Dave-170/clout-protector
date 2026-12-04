import { UserMinus, UserPlus } from 'lucide-react'
import type { Changes } from '@/core'
import { formatDate, plural } from '@/app/lib/format'
import { Avatar } from './Avatar'
import { EmptyState } from './EmptyState'
import { ExportDrop } from './ExportDrop'
import { ProfileLink } from './ProfileLink'

function NameList({ names, empty }: { names: string[]; empty: string }) {
  if (!names.length) return <p className="py-4 text-sm text-muted-foreground">{empty}</p>
  return (
    <ul className="divide-y">
      {names.map((name) => (
        <li key={name} className="flex items-center gap-3 py-2.5">
          <Avatar username={name} className="size-8 text-sm" />
          <ProfileLink username={name} className="truncate font-medium hover:underline">
            @{name}
          </ProfileLink>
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
  /** Adds an older export to the history. Absent in demo mode, which never touches saved data. */
  onOlderExport?: (files: File[]) => Promise<void>
}) {
  const olderDrop = onOlderExport && (
    <ExportDrop compact onFiles={onOlderExport} label="Have an older export? Add it to compare" />
  )
  if (!changes) {
    return (
      <div className="space-y-6">
        <EmptyState mood="sad" title="Nothing to compare yet">
          Clout Protector remembers each export you load. Load a fresh one in a week or two and this is where
          you'll see who unfollowed you.
        </EmptyState>
        {olderDrop}
      </div>
    )
  }
  return (
    <div className="space-y-6">
      <p className="text-muted-foreground">
        Since your export from {formatDate(changes.since)}: {plural(changes.unfollowedYou.length, 'unfollow')}{' '}
        and {plural(changes.newFollowers.length, 'new follower')}.
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-xl border bg-card p-4">
          <h3 className="flex items-center gap-2 font-display text-lg font-semibold">
            <UserMinus className="size-5 text-destructive" aria-hidden /> Unfollowed you
          </h3>
          <NameList names={changes.unfollowedYou} empty="Nobody. Your clout is holding." />
        </section>
        <section className="rounded-xl border bg-card p-4">
          <h3 className="flex items-center gap-2 font-display text-lg font-semibold">
            <UserPlus className="size-5 text-primary" aria-hidden /> New followers
          </h3>
          <NameList names={changes.newFollowers} empty="No new followers this time." />
        </section>
      </div>
      {olderDrop}
    </div>
  )
}
