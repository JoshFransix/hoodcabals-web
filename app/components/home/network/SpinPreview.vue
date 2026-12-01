<script setup lang="ts">
// Decorative wheel you can actually spin (lands on a random segment). Sample prizes/odds.
import type gsapType from 'gsap'
import { previewPrizes, previewWheel } from '~/data/preview'

const SEG = 360 / previewWheel.length
const R = 100
const wheel = ref<SVGGElement>()
const spinning = ref(false)
const result = ref<string | null>(null)
let rotation = 0

// SVG path for segment i (pointer at top, clockwise)
function segPath(i: number) {
  const a0 = ((i * SEG - 90 - SEG / 2) * Math.PI) / 180
  const a1 = (((i + 1) * SEG - 90 - SEG / 2) * Math.PI) / 180
  return `M0 0 L${R * Math.cos(a0)} ${R * Math.sin(a0)} A${R} ${R} 0 0 1 ${R * Math.cos(a1)} ${R * Math.sin(a1)} Z`
}
function labelPos(i: number) {
  const a = ((i * SEG - 90) * Math.PI) / 180
  return { x: 66 * Math.cos(a), y: 66 * Math.sin(a), r: i * SEG }
}

function spin() {
  if (spinning.value) return
  const target = Math.floor(Math.random() * previewWheel.length)
  // land segment `target` under the pointer: rotate so its centre ends at 0°
  const current = ((rotation % 360) + 360) % 360
  const delta = (360 - ((target * SEG + current) % 360)) % 360
  rotation += 360 * 5 + delta
  result.value = null
  if (prefersReducedMotion()) {
    wheel.value!.style.transform = `rotate(${rotation}deg)`
    result.value = previewWheel[target]!
    return
  }
  spinning.value = true
  const gsap = useNuxtApp().$gsap as typeof gsapType
  gsap.to(wheel.value!, {
    rotation,
    svgOrigin: '0 0',
    duration: 4.2,
    ease: 'power4.out',
    onComplete: () => {
      spinning.value = false
      result.value = previewWheel[target]!
    },
  })
}
</script>

<template>
  <NetworkCard title="Cabal Spin" subtitle="Test your luck" icon="/brand/icon-spin.svg" center>
    <div class="grid items-center gap-6 sm:grid-cols-[1fr_minmax(0,14rem)]">
      <div class="flex flex-col items-center">
        <div class="relative w-full max-w-[17rem]">
          <!-- pointer -->
          <svg viewBox="0 0 24 20" class="absolute left-1/2 top-[-6px] z-10 w-6 -translate-x-1/2 drop-shadow-[0_0_6px_var(--lime)]" aria-hidden="true">
            <path d="M12 20 0 0h24Z" fill="var(--lime)" />
          </svg>
          <svg viewBox="-112 -112 224 224" class="w-full" role="img" aria-label="Cabal Spin wheel (preview)">
            <circle r="110" fill="none" stroke="var(--lime)" stroke-width="3" class="glow" />
            <circle r="104" fill="var(--bg)" stroke="var(--line)" />
            <g ref="wheel">
              <path v-for="(s, i) in previewWheel" :key="s" :d="segPath(i)" :fill="i % 2 ? 'var(--panel)' : 'var(--panel-2)'" stroke="var(--line)" stroke-width="1" />
              <text
                v-for="(s, i) in previewWheel"
                :key="`t${s}`"
                :transform="`translate(${labelPos(i).x} ${labelPos(i).y}) rotate(${labelPos(i).r})`"
                text-anchor="middle"
                dominant-baseline="middle"
                class="fill-lime font-mono"
                font-size="10.5"
                font-weight="700"
              >{{ s }}</text>
            </g>
            <circle r="30" fill="var(--bg)" stroke="var(--lime)" stroke-width="2" />
            <image href="/brand/logo-mark.svg" x="-22" y="-22" width="44" height="44" />
          </svg>
        </div>
        <button
          type="button"
          class="hc-chamfer-sm mt-4 bg-lime px-5 py-2 font-head text-sm font-bold uppercase text-bg transition-[filter] hover:brightness-110 disabled:opacity-60"
          :disabled="spinning"
          @click="spin"
        >
          {{ spinning ? 'Spinning…' : 'Spin the preview' }}
        </button>
        <p class="mt-2 h-5 font-mono text-xs text-lime" aria-live="polite">
          <template v-if="result">Landed on {{ result }} — real spins live in the bot.</template>
        </p>
      </div>

      <div class="hc-sub p-4">
        <p class="hc-label !text-[0.6rem] text-lime">Potential prizes</p>
        <ul class="mt-3 space-y-1.5">
          <li v-for="p in previewPrizes" :key="p.prize" class="flex justify-between gap-3 text-xs">
            <span class="text-ink">{{ p.prize }}</span>
            <span class="font-mono text-muted">{{ p.odds }}%</span>
          </li>
        </ul>
        <p class="mt-4 border-t border-line-soft pt-3 text-[0.7rem] leading-relaxed text-muted">
          1 free spin daily for holders. Extra spins cost XP.
        </p>
      </div>
    </div>
  </NetworkCard>
</template>

<style scoped>
.glow { filter: drop-shadow(0 0 8px rgba(183, 255, 0, 0.6)); }
</style>
