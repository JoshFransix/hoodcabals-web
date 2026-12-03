import gsap from 'gsap'

// v-reveal — fade/rise an element in the first time it scrolls into view.
//   <div v-reveal />                       single element
//   <div v-reveal="{ delay: 0.1 }" />
//   <ul v-reveal="{ children: true }" />   stagger the direct children instead
// Server-rendered elements get data-intro so they're hidden before hydration (no flash);
// reduced-motion visitors just see everything.
interface RevealOptions { delay?: number; y?: number; children?: boolean }

export default defineNuxtPlugin((nuxtApp) => {
  const tweens = new WeakMap<HTMLElement, gsap.core.Tween>()

  nuxtApp.vueApp.directive<HTMLElement, RevealOptions | undefined>('reveal', {
    getSSRProps: () => ({ 'data-intro': '' }),
    mounted(el, { value = {} }) {
      el.removeAttribute('data-intro')
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const targets = value.children ? Array.from(el.children) : el
      tweens.set(
        el,
        gsap.fromTo(
          targets,
          { autoAlpha: 0, y: value.y ?? 36 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 1.1,
            ease: 'expo.out',
            delay: value.delay ?? 0,
            stagger: value.children ? 0.08 : 0,
            clearProps: 'transform', // hand transform back to CSS (hover lifts etc.)
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          },
        ),
      )
    },
    beforeUnmount(el) {
      const t = tweens.get(el)
      t?.scrollTrigger?.kill()
      t?.kill()
    },
  })
})
