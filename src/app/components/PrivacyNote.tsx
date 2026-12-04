import { ShieldCheck } from 'lucide-react'

export function PrivacyNote() {
  return (
    <section aria-labelledby="privacy-heading" className="rounded-xl border bg-card p-5">
      <h2 id="privacy-heading" className="flex items-center gap-2 font-semibold">
        <ShieldCheck className="size-5 text-primary" aria-hidden />
        How your data is handled
      </h2>
      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
        <li>Your export is read inside this browser tab. It is never uploaded anywhere.</li>
        <li>No login, no password, no analytics and no trackers.</li>
        <li>
          Your latest lists, keep list, ticks and past exports are saved on this device only, so they're still
          here next time. You can delete all of it in Settings at any time.
        </li>
        <li>Clout Protector never follows or unfollows anyone. You do that yourself in Instagram.</li>
      </ul>
    </section>
  )
}

export function NotAffiliated() {
  return (
    <p className="text-xs text-muted-foreground">
      Clout Protector is an independent open-source project. It is not affiliated with, endorsed by or
      connected to Instagram or Meta.
    </p>
  )
}
