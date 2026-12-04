import { ChevronDown, ExternalLink, Mail, MousePointerClick, Upload } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/app/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs'
import { INSTAGRAM_EXPORT_URL } from '@/app/lib/links'
import { cn } from '@/app/lib/utils'

const STAGES = [
  { icon: MousePointerClick, title: 'Request it', detail: 'About a minute' },
  { icon: Mail, title: 'Wait for the email', detail: 'Minutes to a day or two' },
  { icon: Upload, title: 'Drop it in here', detail: 'Read in your browser' },
]

/** A setting the user has to pick on Instagram's page, styled so it stands out from the instructions. */
function Pick({ children }: { children: ReactNode }) {
  return (
    <strong className="rounded-md bg-primary/12 px-1 py-0.5 font-semibold whitespace-nowrap text-primary">
      {children}
    </strong>
  )
}

function NumberedSteps({ steps, className }: { steps: ReactNode[]; className?: string }) {
  return (
    <ol className={cn('space-y-3 text-sm leading-relaxed', className)}>
      {steps.map((step, i) => (
        <li key={i} className="flex gap-3">
          <span
            aria-hidden
            className="mt-px grid size-6 shrink-0 place-items-center rounded-full border border-primary/40 bg-primary/10 text-xs font-semibold text-primary tabular-nums"
          >
            {i + 1}
          </span>
          <span className="pt-0.5">{step}</span>
        </li>
      ))}
    </ol>
  )
}

const ON_THE_PAGE = [
  <>
    Choose <b>Create export</b> and pick your Instagram account.
  </>,
  <>
    Choose <Pick>Export to device</Pick>.
  </>,
  <>
    Under <b>Customize information</b>, clear everything except <Pick>Followers and following</Pick>.
  </>,
  <>
    Set <b>Date range</b> to <Pick>All time</Pick> and <b>Format</b> to <Pick>JSON</Pick>. HTML works too, but
    JSON is quicker.
  </>,
  <>
    Choose <b>Start export</b>. That's the whole request.
  </>,
]

const FIND_IT_TAIL = (
  <>
    Then <b>Your information and permissions</b> → <b>Export your information</b> (older versions call it{' '}
    <b>Download your information</b>).
  </>
)

/**
 * How to get the export from Instagram: a direct link to the right page, what to pick there, and what
 * happens after. The manual route through the menus is tucked away for when the link doesn't land.
 */
export function ExportGuide({ className }: { className?: string }) {
  return (
    <section
      id="get-export"
      aria-labelledby="guide-heading"
      className={cn('scroll-mt-20 rounded-xl border bg-card p-5 sm:p-6', className)}
    >
      <h2 id="guide-heading" className="font-display text-xl font-semibold">
        Get your export from Instagram
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Instagram makes it for free. You ask once, and they email you when it's ready.
      </p>

      <ol className="mt-5 grid grid-cols-3 gap-2" aria-label="How it works">
        {STAGES.map(({ icon: Icon, title, detail }, i) => (
          <li key={title} className="relative flex flex-col items-center text-center">
            {i > 0 && (
              <span
                aria-hidden
                className="absolute top-5 right-[calc(50%+1.5rem)] left-[calc(-50%+1.5rem)] h-px bg-border"
              />
            )}
            <span className="grid size-10 place-items-center rounded-full border bg-background text-primary">
              <Icon className="size-5" aria-hidden />
            </span>
            <span className="mt-2 text-xs font-semibold sm:text-sm">{title}</span>
            <span className="text-[11px] text-muted-foreground sm:text-xs">{detail}</span>
          </li>
        ))}
      </ol>

      <div className="mt-6 space-y-2">
        <Button size="lg" asChild className="w-full sm:w-auto">
          <a href={INSTAGRAM_EXPORT_URL} target="_blank" rel="noopener noreferrer">
            Open Instagram's export page <ExternalLink aria-hidden />
          </a>
        </Button>
        <p className="text-xs text-muted-foreground">
          Opens in a new tab. Sign in there if Instagram asks; Clout Protector never sees your password.
        </p>
      </div>

      <h3 className="mt-6 text-sm font-semibold">Once it's open</h3>
      <NumberedSteps steps={ON_THE_PAGE} className="mt-3" />

      <div className="mt-6 rounded-lg border border-primary/25 bg-primary/5 p-4 text-sm">
        <p className="font-semibold">Then wait for the email</p>
        <p className="mt-1 text-muted-foreground">
          Instagram emails you when the export is ready: usually within minutes, sometimes a day or two for
          big accounts. Download the zip from that email and drop it here. The download link expires after a
          few days.
        </p>
      </div>

      <details className="group mt-4 rounded-lg border">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-4 py-3 text-sm font-medium hover:bg-accent/50 [&::-webkit-details-marker]:hidden">
          Link didn't land on the export page? Find it in the menus
          <ChevronDown
            className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
            aria-hidden
          />
        </summary>
        <Tabs defaultValue="phone" className="px-4 pb-4">
          <TabsList className="group-data-[orientation=horizontal]/tabs:h-auto">
            <TabsTrigger value="phone" className="min-h-9 px-3">
              Phone app
            </TabsTrigger>
            <TabsTrigger value="web" className="min-h-9 px-3">
              Website
            </TabsTrigger>
          </TabsList>
          <TabsContent value="phone" className="mt-3">
            <NumberedSteps
              steps={[
                <>
                  Go to your profile, tap the <b>☰ menu</b>, then <b>Accounts Center</b>.
                </>,
                FIND_IT_TAIL,
              ]}
            />
          </TabsContent>
          <TabsContent value="web" className="mt-3">
            <NumberedSteps
              steps={[
                <>
                  On instagram.com, open <b>More</b> (bottom left), then <b>Settings</b>, then{' '}
                  <b>Accounts Center</b>.
                </>,
                FIND_IT_TAIL,
              ]}
            />
          </TabsContent>
          <p className="mt-3 text-xs text-muted-foreground">
            Menu names shift a little as Instagram updates. Some accounts see Meta account settings instead of
            Accounts Center.
          </p>
        </Tabs>
      </details>
    </section>
  )
}
