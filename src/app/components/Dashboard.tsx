import { Check, ExternalLink, Layers, Search, Star, StarOff, TriangleAlert, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useDeferredValue, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { analyze, type Account, type SortOrder } from '@/core'
import { Button } from '@/app/components/ui/button'
import { Input } from '@/app/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs'
import { formatMonthYear, plural } from '@/app/lib/format'
import { cn } from '@/app/lib/utils'
import { INSTAGRAM_EXPORT_URL } from '@/app/lib/links'
import { dismissPaceNote, isPaceNoteDismissed } from '@/app/lib/storage'
import type { CloutStore, Session } from '@/app/useCloutStore'
import { AccountList } from './AccountList'
import { ChangesView } from './ChangesView'
import { EmptyState } from './EmptyState'
import { useProfileLinks } from '@/app/lib/profileLinks'
import { ProfileLink } from './ProfileLink'
import { ReviewMode } from './ReviewMode'
import { StatsBar } from './StatsBar'

type Tab = 'leaks' | 'fans' | 'kept' | 'changes'
type Filter = 'all' | 'todo' | 'done'

function IconAction({
  label,
  onClick,
  pressed,
  children,
  className,
}: {
  label: string
  onClick: () => void
  pressed?: boolean
  children: React.ReactNode
  className?: string
}) {
  return (
    <Button
      variant={pressed ? 'default' : 'ghost'}
      size="icon-lg"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      onClick={onClick}
      // 44px on phones, where these are thumb targets; 40px with a pointer.
      className={cn('size-11 sm:size-10', className)}
    >
      {children}
    </Button>
  )
}

function OpenProfile({ username }: { username: string }) {
  const linksEnabled = useProfileLinks()
  const className = 'hidden px-3 sm:inline-flex'
  if (!linksEnabled) {
    return (
      <Button
        variant="outline"
        size="lg"
        disabled
        className={className}
        title="Demo accounts are made up, so there's no profile to open"
      >
        <ExternalLink aria-hidden />
        Open profile
      </Button>
    )
  }
  return (
    <Button variant="outline" size="lg" asChild className={className}>
      <ProfileLink username={username} label={`Open @${username}'s profile`}>
        <ExternalLink aria-hidden />
        Open profile
      </ProfileLink>
    </Button>
  )
}

const since = (prefix: string) => (a: Account) =>
  a.followedAt ? `${prefix} ${formatMonthYear(a.followedAt)}` : 'Date unknown'

function leakHeading(count: number) {
  if (count === 0) return 'Zero clout leaks'
  if (count === 1) return '1 clout leak detected'
  return `${count.toLocaleString('en')} clout leaks detected`
}

export function Dashboard({ session, store }: { session: Session; store: CloutStore }) {
  const [tab, setTab] = useState<Tab>('leaks')
  const [sort, setSort] = useState<SortOrder>('oldest')
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  /** Fixed when review starts, so ticking people off doesn't reshuffle the queue mid-review. */
  const [reviewQueue, setReviewQueue] = useState<Account[]>()
  const [paceDismissed, setPaceDismissed] = useState(isPaceNoteDismissed)
  const deferredQuery = useDeferredValue(query.trim().toLowerCase().replace(/^@/, ''))

  const analysis = useMemo(
    () => analyze(session.data, store.userState, sort),
    [session.data, store.userState, sort],
  )
  const done = useMemo(() => new Set(store.userState.done), [store.userState.done])
  const match = (list: Account[]) =>
    deferredQuery ? list.filter((a) => a.username.includes(deferredQuery)) : list

  const leaks = match(
    analysis.notFollowingBack.filter((a) =>
      filter === 'all' ? true : filter === 'done' ? done.has(a.username) : !done.has(a.username),
    ),
  )
  const hasDates = useMemo(
    () => [...session.data.following, ...session.data.followers].some((a) => a.followedAt !== undefined),
    [session.data],
  )
  const todo = analysis.notFollowingBack.filter((a) => !done.has(a.username))
  const doneCount = analysis.notFollowingBack.length - todo.length

  async function addOlderExport(files: File[]) {
    const result = await store.loadExport(files)
    toast.success(
      result === 'older'
        ? 'Older export added. Changes now compares against it.'
        : "That export is newer than the one on screen, so it's shown now.",
    )
  }

  const tabs: { value: Tab; label: string; count?: number }[] = [
    { value: 'leaks', label: "Don't follow back", count: analysis.stats.notFollowingBack },
    { value: 'fans', label: 'Fans', count: analysis.stats.fans },
    { value: 'kept', label: 'Kept', count: analysis.stats.kept },
    { value: 'changes', label: 'Changes' },
  ]

  const toolbar = (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search usernames"
          aria-label="Search usernames"
          className="h-10 pl-9"
        />
      </div>
      <div className="flex gap-2">
        <Select value={sort} onValueChange={(v) => setSort(v as SortOrder)}>
          <SelectTrigger className="flex-1 data-[size=default]:h-10 sm:w-44" aria-label="Sort order">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="oldest">Followed longest</SelectItem>
            <SelectItem value="newest">Newest first</SelectItem>
            <SelectItem value="az">A–Z</SelectItem>
          </SelectContent>
        </Select>
        {tab === 'leaks' && (
          <Select value={filter} onValueChange={(v) => setFilter(v as Filter)}>
            <SelectTrigger className="flex-1 data-[size=default]:h-10 sm:w-36" aria-label="Show">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Show all</SelectItem>
              <SelectItem value="todo">To do</SelectItem>
              <SelectItem value="done">Done</SelectItem>
            </SelectContent>
          </Select>
        )}
      </div>
    </div>
  )

  const noMatches = (
    <EmptyState mood="shocked" title="No matches">
      Nobody here matches that search.
    </EmptyState>
  )

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1
              className="font-display text-3xl font-bold tracking-tight sm:text-4xl"
              data-testid="leak-heading"
            >
              <span
                key={analysis.stats.notFollowingBack}
                className="inline-block animate-in animation-duration-300 fade-in-50 slide-in-from-bottom-1"
              >
                {leakHeading(analysis.stats.notFollowingBack)}
              </span>
            </h1>
            <p className="mt-1 text-muted-foreground">
              {analysis.stats.notFollowingBack
                ? `${plural(todo.length, 'account')} to deal with, ${doneCount.toLocaleString('en')} done.`
                : 'Everyone you follow follows you back, or is on your keep list.'}
            </p>
          </div>
          {todo.length > 0 && (
            <Button size="lg" onClick={() => setReviewQueue(todo)}>
              <Layers aria-hidden /> Review one by one
            </Button>
          )}
        </div>
        <StatsBar stats={analysis.stats} />
      </motion.div>

      {session.recentOnly && (
        <div
          role="note"
          className="flex items-start gap-3 rounded-xl border border-amber-300/40 bg-amber-300/10 p-4 text-sm"
        >
          <TriangleAlert className="mt-0.5 size-5 shrink-0 text-amber-300" aria-hidden />
          <div className="flex-1 space-y-2">
            <p>
              <strong>This export may be missing people.</strong> Every follow in it is from the last year,
              which usually means it was made with a short date range. If your account is older than that,
              request a new export with <strong>Date range: All time</strong> and remove this one.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" asChild>
                <a href={INSTAGRAM_EXPORT_URL} target="_blank" rel="noopener noreferrer">
                  Open Instagram's export page <ExternalLink aria-hidden />
                </a>
              </Button>
              <Button size="sm" variant="outline" onClick={() => void store.forgetExport(session.takenAt)}>
                Remove this export
              </Button>
            </div>
          </div>
        </div>
      )}

      <AnimatePresence initial={false}>
        {!paceDismissed && analysis.stats.notFollowingBack > 0 && (
          <motion.div
            key="pace"
            role="note"
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="flex animate-in items-start gap-3 rounded-xl border bg-card p-4 text-sm delay-200 animation-duration-500 fade-in-0 fill-mode-backwards slide-in-from-bottom-2">
              <p className="flex-1">
                <strong>Take it slow.</strong> Instagram may briefly block accounts that unfollow lots of
                people quickly. If your list is long, spread it over a few days.
              </p>
              <Button
                variant="ghost"
                size="icon-lg"
                className="-my-2 -mr-2"
                aria-label="Dismiss"
                onClick={() => {
                  dismissPaceNote()
                  setPaceDismissed(true)
                }}
              >
                <X aria-hidden />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Tabs
        value={tab}
        onValueChange={(v) => setTab(v as Tab)}
        className="animate-in delay-300 animation-duration-500 fade-in-0 fill-mode-backwards slide-in-from-bottom-2"
      >
        <TabsList className="grid w-full grid-cols-2 group-data-[orientation=horizontal]/tabs:h-auto sm:inline-flex sm:w-auto">
          {tabs.map((t) => (
            <TabsTrigger key={t.value} value={t.value} className="min-h-10 px-3">
              {t.label}
              {t.count !== undefined && (
                <span className="rounded-full bg-background/60 px-1.5 text-xs tabular-nums">{t.count}</span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="leaks" className="mt-4 space-y-3">
          {toolbar}
          {!hasDates && sort !== 'az' && (
            <p className="text-sm text-muted-foreground">
              This export has no follow dates, so every list is in A–Z order.
            </p>
          )}
          {analysis.stats.notFollowingBack === 0 ? (
            <EmptyState mood="happy" title="Velvet rope, zero ghosts">
              Nobody left outside the rope. Your clout is fully protected.
            </EmptyState>
          ) : leaks.length === 0 ? (
            <EmptyState mood="shocked" title="No matches">
              Nobody here matches that search or filter.
            </EmptyState>
          ) : (
            <AccountList
              key={`leaks-${sort}-${filter}-${deferredQuery}`}
              label="Accounts that don't follow you back"
              accounts={leaks}
              detail={(a) => (done.has(a.username) ? 'Done' : `${since('Following since')(a)}`)}
              dimmed={(a) => done.has(a.username)}
              actions={(a) => (
                <>
                  <OpenProfile username={a.username} />
                  <IconAction
                    label={
                      done.has(a.username) ? `Mark @${a.username} as not done` : `Mark @${a.username} as done`
                    }
                    pressed={done.has(a.username)}
                    onClick={() => store.toggleDone(a.username)}
                  >
                    <Check aria-hidden />
                  </IconAction>
                  <IconAction label={`Keep @${a.username}`} onClick={() => store.toggleKeep(a.username)}>
                    <Star aria-hidden />
                  </IconAction>
                </>
              )}
            />
          )}
        </TabsContent>

        <TabsContent value="fans" className="mt-4 space-y-3">
          {toolbar}
          {analysis.stats.fans === 0 ? (
            <EmptyState mood="sad" title="No fans yet">
              Everyone who follows you, you follow back. Very generous.
            </EmptyState>
          ) : match(analysis.fans).length === 0 ? (
            noMatches
          ) : (
            <>
              <p className="text-sm text-muted-foreground">They follow you, but you don't follow them.</p>
              <AccountList
                key={`fans-${sort}-${deferredQuery}`}
                label="Fans: accounts that follow you that you don't follow back"
                accounts={match(analysis.fans)}
                detail={since('Follows you since')}
                actions={(a) => <OpenProfile username={a.username} />}
              />
            </>
          )}
        </TabsContent>

        <TabsContent value="kept" className="mt-4 space-y-3">
          {toolbar}
          {analysis.stats.kept === 0 ? (
            <EmptyState mood="sad" title="Nobody on the keep list">
              Tap the star on anyone you're happy to follow without a follow-back, like celebrities or brands.
              They'll move here and out of your main list.
            </EmptyState>
          ) : match(analysis.kept).length === 0 ? (
            noMatches
          ) : (
            <AccountList
              key={`kept-${sort}-${deferredQuery}`}
              label="Kept accounts"
              accounts={match(analysis.kept)}
              detail={since('Following since')}
              actions={(a) => (
                <>
                  <OpenProfile username={a.username} />
                  <IconAction
                    label={`Stop keeping @${a.username}`}
                    onClick={() => store.toggleKeep(a.username)}
                    className="text-muted-foreground"
                  >
                    <StarOff aria-hidden />
                  </IconAction>
                </>
              )}
            />
          )}
        </TabsContent>

        <TabsContent value="changes" className="mt-4 space-y-3">
          <ChangesView changes={store.changes} onOlderExport={session.demo ? undefined : addOlderExport} />
        </TabsContent>
      </Tabs>

      <ReviewMode
        key={reviewQueue ? 'open' : 'closed'}
        open={!!reviewQueue}
        onOpenChange={(open) => !open && setReviewQueue(undefined)}
        queue={reviewQueue ?? []}
        onDone={store.toggleDone}
        onKeep={store.toggleKeep}
      />
    </div>
  )
}
