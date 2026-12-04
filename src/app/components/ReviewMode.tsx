import { Check, ExternalLink, Star } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { profileUrl, type Account } from '@/core'
import { Button } from '@/app/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/app/components/ui/dialog'
import { Progress } from '@/app/components/ui/progress'
import { formatMonthYear } from '@/app/lib/format'
import { Avatar } from './Avatar'
import { EmptyState } from './EmptyState'
import { useProfileLinks } from '@/app/lib/profileLinks'
import { ProfileLink } from './ProfileLink'

/**
 * One person at a time: open their profile, unfollow in Instagram, come back, tap Done.
 * Keyboard: O opens the profile, D marks done, K keeps, S skips.
 */
export function ReviewMode({
  open,
  onOpenChange,
  queue,
  onDone,
  onKeep,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  queue: Account[]
  onDone: (username: string) => void
  onKeep: (username: string) => void
}) {
  // The caller fixes the queue when review starts, so finishing one person doesn't reshuffle the rest.
  const linksEnabled = useProfileLinks()
  const [index, setIndex] = useState(0)

  const current = queue[index]
  const progress = queue.length ? (index / queue.length) * 100 : 100
  const next = () => setIndex((i) => i + 1)

  const act = {
    open: () => {
      if (current && linksEnabled) window.open(profileUrl(current.username), '_blank', 'noopener,noreferrer')
    },
    done: () => {
      if (!current) return
      onDone(current.username)
      next()
    },
    keep: () => {
      if (!current) return
      onKeep(current.username)
      next()
    },
    skip: () => current && next(),
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const key = e.key.toLowerCase()
      if (key === 'o') act.open()
      else if (key === 'd') act.done()
      else if (key === 'k') act.keep()
      else if (key === 's' || key === 'arrowright') act.skip()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogTitle className="font-display text-xl">Review one by one</DialogTitle>
        <DialogDescription>
          {current
            ? `${(index + 1).toLocaleString('en')} of ${queue.length.toLocaleString('en')}. Open their profile, unfollow in Instagram, then come back and tap Done.`
            : 'All caught up.'}
        </DialogDescription>
        <Progress value={progress} aria-label="Review progress" />
        <div className="relative min-h-72 overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            {current ? (
              <motion.div
                key={current.username}
                initial={{ opacity: 0, x: 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -60 }}
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                className="flex flex-col items-center gap-3 py-4 text-center"
              >
                <Avatar username={current.username} className="size-24 text-4xl" />
                <p className="text-xl font-semibold break-all" data-testid="review-username">
                  @{current.username}
                </p>
                <p className="text-sm text-muted-foreground">
                  {current.followedAt
                    ? `Following since ${formatMonthYear(current.followedAt)}. Doesn't follow you back.`
                    : "Doesn't follow you back."}
                </p>
                <div className="mt-3 grid w-full gap-2">
                  {linksEnabled ? (
                    <Button size="lg" asChild className="h-12 sm:h-10">
                      <ProfileLink username={current.username}>
                        <ExternalLink aria-hidden /> Open profile
                      </ProfileLink>
                    </Button>
                  ) : (
                    <Button
                      size="lg"
                      className="h-12 sm:h-10"
                      disabled
                      title="Demo accounts are made up, so there's no profile to open"
                    >
                      <ExternalLink aria-hidden /> Open profile
                    </Button>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    <Button size="lg" variant="secondary" className="h-12 sm:h-10" onClick={act.done}>
                      <Check aria-hidden /> Done
                    </Button>
                    <Button size="lg" variant="secondary" className="h-12 sm:h-10" onClick={act.keep}>
                      <Star aria-hidden /> Keep
                    </Button>
                  </div>
                  <Button variant="ghost" size="lg" onClick={act.skip}>
                    Skip for now
                  </Button>
                </div>
              </motion.div>
            ) : (
              <motion.div key="finished" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <EmptyState mood="happy" title="Rope secured">
                  You've been through everyone in the queue. Load a fresh export in a few days to confirm the
                  unfollows.
                </EmptyState>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <p className="hidden text-center text-xs text-muted-foreground sm:block">
          Shortcuts: O open profile · D done · K keep · S skip
        </p>
      </DialogContent>
    </Dialog>
  )
}
