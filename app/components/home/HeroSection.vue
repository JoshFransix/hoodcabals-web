<script setup lang="ts">
import type gsapType from 'gsap'

const TAGLINE = 'OBSERVE · CONTRIBUTE · ASCEND'

const root = ref<HTMLElement>()
const glowScroll = ref<HTMLElement>()
const glowMouse = ref<HTMLElement>()
const artScroll = ref<HTMLElement>()
const artMouse = ref<HTMLElement>()
const hciScroll = ref<HTMLElement>()
const hciMouse = ref<HTMLElement>()
const content = ref<HTMLElement>()

// SSR / no-JS / reduced motion: full tagline. With motion it is reset to 0 and typed in.
const typed = ref(TAGLINE.length)
const typedChars = computed(() => [...TAGLINE.slice(0, typed.value)])
const glitching = ref(false)

let mm: gsap.MatchMedia | undefined

onMounted(() => {
  const { $gsap } = useNuxtApp()
  const gsap = $gsap as typeof gsapType
  const el = root.value!
  const q = gsap.utils.selector(el)

  mm = gsap.matchMedia()
  mm.add(
    { motion: '(prefers-reduced-motion: no-preference)', fine: '(hover: hover) and (pointer: fine)' },
    (ctx) => {
      const { motion, fine } = ctx.conditions as { motion: boolean; fine: boolean }
      if (!motion) {
        typed.value = TAGLINE.length
        return
      }

      // ── intro ──────────────────────────────────────────────
      typed.value = 0
      const counter = { n: 0 }
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .fromTo(artMouse.value!, { autoAlpha: 0, scale: 1.14 }, { autoAlpha: 1, scale: 1, duration: 2.4 }, 0)
        .fromTo(glowMouse.value!, { autoAlpha: 0 }, { autoAlpha: 1, duration: 2 }, 0.2)
        .fromTo(q('[data-a="status"]'), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 0.35)
        .fromTo(q('[data-a="tagline"]'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, 0.5)
        .to(counter, { n: TAGLINE.length, duration: 1.15, ease: 'none', onUpdate: () => (typed.value = Math.round(counter.n)) }, 0.55)
        // lines rise out of a mask; the mask only exists during the reveal so nothing is ever cropped afterwards
        .set(q('.line'), { clipPath: 'inset(-0.2em -100vw 0 -100vw)' }, 0)
        .set(q('[data-a="title"]'), { autoAlpha: 1 }, 0.6)
        .fromTo(q('.line-inner'), { yPercent: 115 }, { yPercent: 0, duration: 1.3, stagger: 0.12 }, 0.6)
        .set(q('.line'), { clipPath: 'none' }, 2.1)
        .fromTo(q('[data-a="copy"]'), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.1 }, 1.0)
        .fromTo(q('[data-a="cta"]'), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08 }, 1.15)
        .fromTo(hciMouse.value!, { autoAlpha: 0, scale: 0.85, rotate: -8 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 1.4 }, 1.0)
        .fromTo(q('[data-a="corner"]'), { autoAlpha: 0, x: 20 }, { autoAlpha: 1, x: 0, duration: 1.2 }, 1.3)

      // ── scroll parallax (outer wrappers) ───────────────────
      gsap
        .timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } })
        .to(artScroll.value!, { yPercent: 16, ease: 'none' }, 0)
        .to(glowScroll.value!, { yPercent: 28, ease: 'none' }, 0)
        .to(hciScroll.value!, { yPercent: -70, ease: 'none' }, 0)
        .to(content.value!, { yPercent: -12, opacity: 0.1, ease: 'none' }, 0)

      // ── mouse parallax (inner wrappers, desktop only) ──────
      let onMove: ((e: PointerEvent) => void) | undefined
      if (fine) {
        const to = (t: Element, p: 'x' | 'y') => gsap.quickTo(t, p, { duration: 1.4, ease: 'power3.out' })
        const art = [to(artMouse.value!, 'x'), to(artMouse.value!, 'y')]
        const hci = [to(hciMouse.value!, 'x'), to(hciMouse.value!, 'y')]
        const glow = [to(glowMouse.value!, 'x'), to(glowMouse.value!, 'y')]
        onMove = (e) => {
          const nx = (e.clientX / window.innerWidth - 0.5) * 2
          const ny = (e.clientY / window.innerHeight - 0.5) * 2
          art[0]!(-nx * 16); art[1]!(-ny * 10)
          hci[0]!(nx * 28); hci[1]!(ny * 18)
          glow[0]!(nx * 46); glow[1]!(ny * 28)
        }
        el.addEventListener('pointermove', onMove, { passive: true })
      }

      // ── occasional headline glitch (only while hero is on screen) ──
      let timer: ReturnType<typeof setTimeout>
      const schedule = (delay: number) => {
        timer = setTimeout(() => {
          if (window.scrollY < el.offsetHeight * 0.8 && !document.hidden) {
            glitching.value = true
            setTimeout(() => (glitching.value = false), 300)
          }
          schedule(4000 + Math.random() * 5000)
        }, delay)
      }
      schedule(3200)

      return () => {
        clearTimeout(timer)
        glitching.value = false
        if (onMove) el.removeEventListener('pointermove', onMove)
      }
    },
  )
})

onBeforeUnmount(() => mm?.revert())
</script>

<template>
  <section id="top" ref="root" class="hero relative isolate flex min-h-[100svh] overflow-hidden md:min-h-[max(100svh,680px)]">
    <!-- L1 · lime glow behind the figure -->
    <div ref="glowScroll" aria-hidden="true" class="pointer-events-none absolute inset-0 -z-20">
      <div ref="glowMouse" data-intro class="hero-glow absolute" />
    </div>

    <!-- L2–L3 · artwork + fades + scanlines, masked out at the bottom so the page's circuit
         background continues seamlessly underneath (no hard edge) -->
    <div class="hero-visual pointer-events-none absolute inset-0 -z-10">
    <div ref="artScroll" class="hero-art absolute">
      <div ref="artMouse" data-intro class="absolute -inset-[4%]">
        <picture>
          <source media="(max-width: 767px)" srcset="/assets/hero/hero-960.webp" width="960" height="540" />
          <img
            src="/assets/hero/hero-1672.webp"
            alt="Hooded Hood Cabals operatives with glowing eyes in front of a dark lime-lit city"
            width="1672"
            height="941"
            fetchpriority="high"
            decoding="async"
            class="size-full object-cover object-[63%_28%] md:object-[50%_28%]"
          />
        </picture>
      </div>
    </div>
    <div aria-hidden="true" class="hero-fade absolute inset-0" />
    <div aria-hidden="true" class="absolute inset-0 opacity-60 [background-image:url(/assets/patterns/scanlines.svg)]" />
    </div>

    <!-- L4 · HCI mark -->
    <div ref="hciScroll" aria-hidden="true" class="pointer-events-none absolute right-[5%] top-[20%] hidden w-[clamp(120px,13vw,210px)] -rotate-[9deg] lg:block">
      <img ref="hciMouse" data-intro src="/brand/hci-mark.svg" alt="" width="220" height="120" class="w-full drop-shadow-[0_0_18px_rgba(183,255,0,0.45)]" />
    </div>

    <!-- L5 · content -->
    <div ref="content" class="hc-container relative flex flex-col justify-end pb-[max(2.75rem,env(safe-area-inset-bottom))] pt-[calc(var(--nav-h)+2rem)] md:justify-center md:pb-24">
      <div>
        <div data-a="status" data-intro class="mb-5">
          <StatusOnline />
        </div>

        <p data-a="tagline" data-intro class="hc-label mb-5 text-ink md:mb-6">
          <span class="sr-only">{{ TAGLINE }}</span>
          <span aria-hidden="true" class="grid">
            <span class="invisible [grid-area:1/1]">{{ TAGLINE }}_</span>
            <span class="[grid-area:1/1]">
              <span v-for="(ch, i) in typedChars" :key="i" :class="ch === '·' ? 'text-lime' : ''">{{ ch }}</span><span class="caret" />
            </span>
          </span>
        </p>

        <h1 data-a="title" data-intro class="hero-title font-display uppercase" :class="{ 'is-glitching': glitching }">
          <span class="line"><span class="line-inner" data-text="HOOD"><span class="fill hood">HOOD</span></span></span>
          <span class="line">
            <span class="line-inner" data-text="CABALS">
              <span class="cabals-glow" aria-hidden="true">CABALS</span>
              <span class="fill cabals">CABALS</span>
            </span>
          </span>
        </h1>

        <p data-a="copy" data-intro class="mt-6 max-w-[40rem] font-head text-xl font-semibold text-ink md:text-2xl">
          An intelligence network for the people.
        </p>
        <p data-a="copy" data-intro class="mt-3 max-w-[28rem] text-[0.98rem] leading-relaxed text-muted md:text-base">
          Earn XP. Build your reputation. Unlock exclusive rewards and become a legend in the Cabal.
        </p>

        <div class="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <HcButton data-a="cta" data-intro :href="LINKS.telegram" label="Join the Network" size="lg" />
          <HcButton data-a="cta" data-intro href="#network" label="Learn More" variant="ghost" size="lg" />
        </div>
      </div>
    </div>

    <!-- corner tag -->
    <div data-a="corner" data-intro class="pointer-events-none absolute bottom-10 right-[clamp(1.1rem,4vw,2.5rem)] hidden text-right md:block">
      <p class="hc-label leading-relaxed !tracking-[0.24em] text-muted">
        More than<br />a community…<br /><span class="text-ink">a cabal.</span>
      </p>
      <span class="stripes ml-auto mt-3 block" aria-hidden="true" />
    </div>
  </section>
</template>

<style scoped>
/* artwork box: top of screen on mobile, right-weighted full height on desktop */
.hero-art { inset: 0 0 auto 0; height: 74svh; }
@media (min-width: 768px) {
  .hero-art { inset: 0 0 0 10%; height: auto; }
}
@media (min-width: 1024px) {
  .hero-art { left: 18%; }
}

.hero-glow {
  left: 50%;
  top: 8%;
  width: min(70vw, 900px);
  aspect-ratio: 1;
  translate: -50% 0;
  background: radial-gradient(circle, rgba(183, 255, 0, 0.22), rgba(183, 255, 0, 0.06) 40%, transparent 68%);
}
@media (min-width: 1024px) {
  .hero-glow { left: 61%; top: -10%; }
}

.hero-visual {
  -webkit-mask-image: linear-gradient(180deg, #000 72%, transparent 100%);
  mask-image: linear-gradient(180deg, #000 72%, transparent 100%);
}

/* readability fades: darken behind the copy (bottom on mobile, left on desktop) */
.hero-fade {
  background:
    linear-gradient(180deg, rgba(5, 6, 5, 0.75) 0%, transparent 18%),
    linear-gradient(0deg, var(--bg) 30%, rgba(5, 6, 5, 0.75) 48%, transparent 72%);
}
@media (min-width: 768px) {
  .hero-fade {
    background:
      linear-gradient(180deg, rgba(5, 6, 5, 0.7) 0%, transparent 16%),
      linear-gradient(90deg, var(--bg) 8%, rgba(5, 6, 5, 0.86) 30%, rgba(5, 6, 5, 0.2) 55%, transparent 70%);
  }
}

/* ── headline ── */
.hero-title {
  font-weight: 900;
  line-height: 0.9;
  letter-spacing: -0.005em;
  font-size: clamp(2.9rem, 15.5vw, 5.6rem);
}
@media (min-width: 768px) {
  .hero-title { font-size: clamp(4rem, 8.4vw, 8.25rem); }
}
.line { display: block; white-space: nowrap; }
.line-inner { position: relative; display: inline-block; }
.fill {
  position: relative;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.hood { background-image: linear-gradient(180deg, #ffffff 0%, #e6ebe0 45%, #9aa391 100%); }
.cabals { background-image: linear-gradient(180deg, var(--lime-glow) 0%, var(--lime) 50%, var(--lime-dim) 100%); }
/* glow = blurred plain-colour copy behind the gradient text (a filter on the
   gradient text itself renders as a dark box in Chromium) */
.cabals-glow {
  position: absolute;
  inset: 0;
  color: var(--lime);
  filter: blur(22px);
  opacity: 0.32;
  pointer-events: none;
}

/* glitch: two offset copies flash for ~300ms */
.line-inner::before,
.line-inner::after {
  content: attr(data-text);
  position: absolute;
  inset: 0;
  z-index: 1;
  opacity: 0;
  pointer-events: none;
}
.line-inner::before { color: var(--lime-glow); }
.line-inner::after { color: #e9ffe0; }
.is-glitching .line-inner::before { animation: glitch-a 0.3s steps(2) both; }
.is-glitching .line-inner::after { animation: glitch-b 0.3s steps(2) both; }
.is-glitching .line-inner { animation: glitch-skew 0.3s steps(3) both; }
@keyframes glitch-a {
  0% { opacity: 0.9; transform: translate(-4px, 0); clip-path: inset(10% 0 62% 0); }
  50% { opacity: 0.9; transform: translate(5px, 0); clip-path: inset(58% 0 12% 0); }
  100% { opacity: 0; transform: none; clip-path: inset(0); }
}
@keyframes glitch-b {
  0% { opacity: 0.7; transform: translate(4px, 0); clip-path: inset(66% 0 8% 0); }
  50% { opacity: 0.7; transform: translate(-3px, 0); clip-path: inset(22% 0 50% 0); }
  100% { opacity: 0; transform: none; clip-path: inset(0); }
}
@keyframes glitch-skew {
  0% { transform: skewX(-6deg); }
  33% { transform: skewX(4deg) translateX(2px); }
  100% { transform: none; }
}

.caret {
  display: inline-block;
  width: 0.55em;
  height: 0.95em;
  margin-left: 0.25em;
  vertical-align: -0.12em;
  background: var(--lime);
  box-shadow: 0 0 10px var(--lime);
  animation: blink 1s steps(1) infinite;
}
@keyframes blink { 50% { opacity: 0; } }

.stripes {
  width: 64px;
  height: 10px;
  background: repeating-linear-gradient(-55deg, var(--lime) 0 3px, transparent 3px 7px);
  opacity: 0.85;
}
</style>
