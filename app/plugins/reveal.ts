import gsap from 'gsap'

// v-reveal: fade/rise an element in the first time it scrolls into view.
//   <div v-reveal />                       single element
//   <div v-reveal="{ delay: 0.1 }" />
//   <ul v-reveal="{ children: true }" />   stagger the direct children instead
// Server-rendered elements get data-intro so they're hidden before hydration (no flash);
// reduced-motion visitors just see everything. One shared IntersectionObserver, so revealing
// costs no layout reads (a ScrollTrigger per element forced a reflow on every refresh).
interface RevealOptions { delay?: number; y?: number; children?: boolean }

export default defineNuxtPlugin((nuxtApp) => {
  const options = new WeakMap<Element, RevealOptions>()
  const tweens = new WeakMap<Element, gsap.core.Tween>()
  let io: IntersectionObserver | undefined

  function play(el: HTMLElement) {
    const value = options.get(el) ?? {}
    const targets = value.children ? Array.from(el.children) : el
    tweens.set(
      el,
      gsap.to(targets, {
        autoAlpha: 1,
        y: 0,
        duration: 1.1,
        ease: 'expo.out',
        delay: value.delay ?? 0,
        stagger: value.children ? 0.08 : 0,
        clearProps: 'transform', // hand transform back to CSS (hover lifts etc.)
      }),
    )
  }

  const observer = () =>
    (io ??= new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          io!.unobserve(e.target)
          play(e.target as HTMLElement)
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    ))

  nuxtApp.vueApp.directive<HTMLElement, RevealOptions | undefined>('reveal', {
    getSSRProps: () => ({ 'data-intro': '' }),
    mounted(el, { value = {} }) {
      el.removeAttribute('data-intro')
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      options.set(el, value)
      gsap.set(value.children ? Array.from(el.children) : el, { autoAlpha: 0, y: value.y ?? 36 })
      observer().observe(el)
    },
    beforeUnmount(el) {
      io?.unobserve(el)
      tweens.get(el)?.kill()
    },
  })
})
