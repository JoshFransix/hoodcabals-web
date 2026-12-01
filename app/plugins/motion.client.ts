import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

// GSAP + ScrollTrigger + Lenis, wired to one ticker so scroll and animation stay in sync.
// Lenis is skipped entirely when the visitor prefers reduced motion (native scroll instead).
export default defineNuxtPlugin((nuxtApp) => {
  gsap.registerPlugin(ScrollTrigger)
  gsap.defaults({ ease: 'expo.out', duration: 0.9 })

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let lenis: Lenis | null = null

  if (!reduced) {
    const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      autoRaf: false,
      anchors: { offset: -navH }, // in-page #links glide instead of jump
    })
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add((time) => lenis!.raf(time * 1000))
    gsap.ticker.lagSmoothing(0)
  }

  nuxtApp.hook('page:finish', () => {
    lenis?.scrollTo(0, { immediate: true })
    requestAnimationFrame(() => ScrollTrigger.refresh())
  })

  return { provide: { lenis, gsap, ScrollTrigger } }
})
