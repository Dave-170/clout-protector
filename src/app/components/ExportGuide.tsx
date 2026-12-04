import { Monitor, Smartphone } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs'

const SHARED_STEPS = [
  <>
    Open <strong>Your information and permissions</strong>, then <strong>Export your information</strong>{' '}
    (older versions call it <strong>Download your information</strong>).
  </>,
  <>
    Choose <strong>Create export</strong>, pick your Instagram account, then <strong>Export to device</strong>
    .
  </>,
  <>
    Under <strong>Customize information</strong>, clear everything except{' '}
    <strong>Followers and following</strong>.
  </>,
  <>
    Set <strong>Date range</strong> to <strong>All time</strong> and <strong>Format</strong> to{' '}
    <strong>JSON</strong>. HTML works too, but JSON is quicker to read.
  </>,
  <>
    Start the export. Instagram emails you when it's ready, usually within a few minutes to a few hours.
    Download the zip and drop it here.
  </>,
]

function Steps({ first }: { first: React.ReactNode }) {
  return (
    <ol className="list-decimal space-y-2.5 pl-5 text-sm leading-relaxed marker:text-primary">
      <li>{first}</li>
      {SHARED_STEPS.map((step, i) => (
        <li key={i}>{step}</li>
      ))}
    </ol>
  )
}

/** How to get the export from Instagram, for the phone app and for the website. */
export function ExportGuide() {
  return (
    <section aria-labelledby="guide-heading" className="rounded-xl border bg-card p-5">
      <h2 id="guide-heading" className="font-display text-lg font-semibold">
        Get your export from Instagram
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        It's free and takes a minute to request. Menu names can shift a little as Instagram updates.
      </p>
      <Tabs defaultValue="phone" className="mt-4">
        <TabsList>
          <TabsTrigger value="phone">
            <Smartphone aria-hidden /> Phone app
          </TabsTrigger>
          <TabsTrigger value="web">
            <Monitor aria-hidden /> Website
          </TabsTrigger>
        </TabsList>
        <TabsContent value="phone" className="mt-4">
          <Steps
            first={
              <>
                Go to your profile, tap the <strong>☰ menu</strong>, then <strong>Accounts Center</strong>.
              </>
            }
          />
        </TabsContent>
        <TabsContent value="web" className="mt-4">
          <Steps
            first={
              <>
                On instagram.com, open <strong>More</strong> (bottom left), then <strong>Settings</strong>,
                then <strong>Accounts Center</strong>.
              </>
            }
          />
        </TabsContent>
      </Tabs>
    </section>
  )
}
