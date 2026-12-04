// Types for the unmodified Scroll Craft engine in scrollcraft.js, which attaches itself to window.
interface ScrollCraftInstance {
  destroy?: () => void
}

interface ScrollCraftGlobal {
  mount: (root: Element) => ScrollCraftInstance
  reduce: boolean
  instances: ScrollCraftInstance[]
}

interface Window {
  ScrollCraft: ScrollCraftGlobal
}
