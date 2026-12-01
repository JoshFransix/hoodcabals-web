/** Current prefers-reduced-motion state (client only; false during SSR). */
export function prefersReducedMotion(): boolean {
  return import.meta.client && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Fine pointer (mouse/trackpad) — used to skip hover/mouse effects on touch screens. */
export function hasFinePointer(): boolean {
  return import.meta.client && window.matchMedia('(hover: hover) and (pointer: fine)').matches
}

/** Pause / resume page scrolling (menus, modals). Works with or without Lenis. */
export function useScrollLock() {
  const { $lenis } = useNuxtApp()
  return {
    lock() {
      $lenis?.stop()
      document.documentElement.style.overflow = 'hidden'
    },
    unlock() {
      $lenis?.start()
      document.documentElement.style.overflow = ''
    },
  }
}
