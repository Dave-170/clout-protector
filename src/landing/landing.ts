// The landing page's own choreography: the bespoke parts the Scroll Craft engine does not do.
//  - The sort: the page runs the follow-back check on a made-up account and each name
//    crosses the rope to the side it belongs on. Non-followers turn into ghosts.
//  - The divider: the post shows how far down the page you are, and at the close it
//    travels to the edge while the rope closes across the page.
//  - A small pointer lean on the hero planes, on fine pointers only.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const finePointer = matchMedia('(hover: hover) and (pointer: fine)')
const phone = matchMedia('(max-width: 860px)')

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/** Same progress the engine publishes for a pinned act: 0 when it pins, 1 when it lets go. */
function pinnedProgress(act: HTMLElement) {
  const rect = act.getBoundingClientRect()
  const travel = Math.max(rect.height - innerHeight, 1)
  return clamp(-rect.top / travel)
}

interface Tag {
  el: HTMLElement
  side: 'in' | 'out'
  width: number
  /** Index among the tags going to the same side. */
  slot: number
  /** Order in which it leaves the pile. */
  order: number
}

function setupSort() {
  const stage = document.querySelector<HTMLElement>('[data-cp-sort]')
  const act = stage?.closest<HTMLElement>('[data-sc-act]')
  if (!stage || !act) return () => {}

  // The real check, on the sample: you follow everyone in the pile; these follow you back.
  const followers = new Set((stage.dataset.followers ?? '').split(/\s+/).filter(Boolean))
  const els = [...stage.querySelectorAll<HTMLElement>('.cp-tag')]
  const counts = { in: 0, out: 0 }
  const tags: Tag[] = els.map((el, order) => {
    const side = followers.has(el.dataset.user ?? '') ? 'in' : 'out'
    el.dataset.side = side
    return { el, side, width: 0, slot: counts[side]++, order }
  })
  const slots = {
    in: stage.querySelector<HTMLElement>('.cp-slots[data-side="in"]'),
    out: stage.querySelector<HTMLElement>('.cp-slots[data-side="out"]'),
  }

  let layout: { pile: { x: number; y: number }[]; target: { x: number; y: number }[] } | undefined

  function measure() {
    if (!stage) return
    const s = stage.getBoundingClientRect()
    for (const t of tags) t.width = t.el.offsetWidth
    const rowH = phone.matches ? 40 : 50
    const pileX = s.width / 2
    const pileY = phone.matches ? s.height / 2 : s.height * 0.62
    const target = tags.map((t) => {
      const box = slots[t.side]?.getBoundingClientRect()
      if (!box) return { x: pileX, y: pileY }
      const perSide = tags.filter((o) => o.side === t.side).length
      // Two columns on a phone too, so eight names fit above the rope.
      const cols = phone.matches ? 2 : clamp(Math.floor(box.width / 190), 1, 2)
      const rows = Math.ceil(perSide / cols)
      const cellW = box.width / cols
      const col = t.slot % cols
      const row = Math.floor(t.slot / cols)
      const fromTop = box.top - s.top + Math.max(0, (box.height - rows * rowH) / 2) * 0.3
      // Inside fills from the post outwards on the left; outside mirrors it on the right.
      const cellLeft =
        t.side === 'in' ? box.right - s.left - (col + 1) * cellW : box.left - s.left + col * cellW
      const x = t.side === 'in' ? cellLeft + cellW - t.width - 8 : cellLeft + 8
      return { x: Math.max(4, Math.min(x, s.width - t.width - 4)), y: fromTop + row * rowH }
    })
    // A loose, slightly messy pile on the rope: one crowd.
    const pile = tags.map((t, i) => ({
      x: pileX - t.width / 2 + ((i % 3) - 1) * 26 + (i % 2 ? 9 : -7),
      y: pileY - 20 - (tags.length - i) * (phone.matches ? 5 : 7),
    }))
    layout = { pile, target }
  }

  function render() {
    if (!layout) measure()
    if (!layout || !stage) return
    const p = reduce ? 1 : pinnedProgress(act!)
    let signature = 0
    for (const t of tags) {
      // Authored silence until 0.18, then names leave the pile one after another.
      const start = 0.2 + t.order * 0.034
      const k = easeInOut(clamp((p - start) / 0.2))
      const from = layout.pile[t.order]!
      const to = layout.target[t.order]!
      const x = from.x + (to.x - from.x) * k
      // A small hop over the rope on the way across.
      const y = from.y + (to.y - from.y) * k - Math.sin(k * Math.PI) * 26
      const tilt = (1 - k) * ((t.order % 5) - 2) * 4
      t.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`
      t.el.style.zIndex = String(k > 0 && k < 1 ? 30 : 10 + t.order)
      const g = t.side === 'out' ? clamp((k - 0.35) / 0.45) : 0
      t.el.style.setProperty('--g', g.toFixed(3))
      t.el.classList.toggle('is-ghost', g > 0.5)
      signature += k
    }
    stage.dataset.scVerifyState = signature.toFixed(2)
  }

  addEventListener('resize', () => {
    layout = undefined
  })
  phone.addEventListener('change', () => {
    layout = undefined
  })
  document.fonts?.ready.then(() => {
    layout = undefined
  })
  return render
}

function setupDivider() {
  const root = document.documentElement
  const close = document.querySelector<HTMLElement>('[data-cp-close]')
  const closeAct = close?.closest<HTMLElement>('[data-sc-act]')

  return () => {
    const max = Math.max(document.documentElement.scrollHeight - innerHeight, 1)
    root.style.setProperty('--cp-page', clamp(scrollY / max).toFixed(4))
    if (!closeAct) return
    // Map the collapse across the close stage's whole arrival, not only its short pin.
    const rect = closeAct.getBoundingClientRect()
    const travel = Math.max(rect.height - innerHeight, 1)
    const q = clamp((innerHeight - rect.top) / (innerHeight + travel))
    const collapse = easeInOut(clamp((q - 0.3) / 0.55))
    // No moving post on a phone, so the rope draw carries the close there and lands inside the pin.
    const draw = phone.matches ? easeOut(clamp((q - 0.72) / 0.28)) : easeOut(clamp((q - 0.55) / 0.4))
    root.style.setProperty('--cp-collapse', collapse.toFixed(4))
    root.style.setProperty('--cp-rope-draw', draw.toFixed(4))
    close!.dataset.scVerifyState = `${collapse.toFixed(2)}:${draw.toFixed(2)}`
    if (collapse === 1 && draw === 1) close!.dataset.scVerifyHold = 'true'
    else delete close!.dataset.scVerifyHold
  }
}

function setupLean() {
  const scene = document.querySelector<HTMLElement>('.cp-scene')
  if (!scene || reduce) return () => false
  const target = { x: 0, y: 0 }
  const now = { x: 0, y: 0 }
  addEventListener(
    'pointermove',
    (e) => {
      if (!finePointer.matches) return
      target.x = (e.clientX / innerWidth) * 2 - 1
      target.y = (e.clientY / innerHeight) * 2 - 1
    },
    { passive: true },
  )
  return () => {
    // Ease toward the pointer rather than tracking it, so the lean has some weight.
    now.x += (target.x - now.x) * 0.08
    now.y += (target.y - now.y) * 0.08
    scene.style.setProperty('--cp-mx', now.x.toFixed(3))
    scene.style.setProperty('--cp-my', now.y.toFixed(3))
    return Math.abs(target.x - now.x) + Math.abs(target.y - now.y) > 0.002
  }
}

export function startLanding() {
  const sort = setupSort()
  const divider = setupDivider()
  const lean = setupLean()

  let queued = false
  const frame = () => {
    queued = false
    sort()
    divider()
    if (lean()) queue()
  }
  const queue = () => {
    if (queued) return
    queued = true
    requestAnimationFrame(frame)
  }
  addEventListener('scroll', queue, { passive: true })
  addEventListener('resize', queue)
  addEventListener('pointermove', queue, { passive: true })
  document.fonts?.ready.then(queue)
  queue()
}
