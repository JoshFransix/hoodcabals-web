<script setup lang="ts">
const { me, play, loading, refresh } = usePlay()
const { data: cfg } = useFetch<CabalConfig>('/api/config', { key: 'cabal-config' })

const prizes = computed(() => cfg.value?.spin.prizes ?? [])
const costs = computed(() => cfg.value?.spin.costs ?? [0, 2500, 5000])
const totalWeight = computed(() => prizes.value.reduce((s, p) => s + p.weight, 0) || 1)
const slice = computed(() => 360 / Math.max(1, prizes.value.length))

// Segment i spans [i*slice, (i+1)*slice) clockwise from the top pointer.
function arc(i: number): string {
  const a0 = ((i * slice.value - 90) * Math.PI) / 180
  const a1 = (((i + 1) * slice.value - 90) * Math.PI) / 180
  const r = 96
  const large = slice.value > 180 ? 1 : 0
  return `M0 0 L${(r * Math.cos(a0)).toFixed(2)} ${(r * Math.sin(a0)).toFixed(2)} A${r} ${r} 0 ${large} 1 ${(r * Math.cos(a1)).toFixed(2)} ${(r * Math.sin(a1)).toFixed(2)}Z`
}
const short = (label: string) => label.replace(/[^\p{L}\p{N}+×,()\s]/gu, '').trim().replace(/\s+\(1h\)$/, '')

const rotation = ref(0)
const spinning = ref(false)
const result = ref<SpinOutcome | null>(null)
const error = ref('')
const reduced = ref(false)
onMounted(() => (reduced.value = prefersReducedMotion()))

const SPIN_MS = 4200

async function spinNow() {
  error.value = ''
  result.value = null
  spinning.value = true
  try {
    const r = await $fetch<SpinOutcome>('/api/me/spin', { method: 'POST' })
    const i = Math.max(0, prizes.value.findIndex((p) => p.key === r.prize))
    const target = -((i + 0.5) * slice.value)
    const current = rotation.value
    const delta = (((target - current) % 360) + 360) % 360
    rotation.value = current + (reduced.value ? 0 : 360 * 5) + delta
    await new Promise((res) => setTimeout(res, reduced.value ? 0 : SPIN_MS))
    result.value = r
    await refresh()
  } catch (err) {
    error.value = errorText(err, 'The wheel jammed. Try again.')
  } finally {
    spinning.value = false
  }
}

const state = computed(() => play.value?.spin)
const buttonLabel = computed(() => {
  if (spinning.value) return 'Spinning'
  const c = state.value?.nextCost
  return c ? `Spin for ${formatInt(c)} XP` : 'Free spin'
})

useSeoMeta({
  title: 'Cabal Spin · HOOD CABALS',
  description: 'One free spin a day for Hood Cabals holders: XP, boosts, badges, roles and the Cabal Jackpot.',
})
</script>

<template>
  <section aria-labelledby="spin-title" class="relative pb-20 pt-[calc(var(--nav-h)+3.5rem)] md:pb-28 md:pt-[calc(var(--nav-h)+5rem)]">
    <div class="hc-container">
      <SectionHeading id="spin-title" eyebrow="Cabal Spin" title="Spin the" accent="wheel.">
        Holders get a free spin every day, then up to {{ costs.length - 1 }} more for XP. Same wheel and odds as the bot.
      </SectionHeading>

      <div class="grid items-start gap-8 lg:grid-cols-[minmax(0,28rem)_1fr]">
        <div class="relative mx-auto w-full max-w-md">
          <svg viewBox="-100 -108 200 208" class="w-full" role="img" :aria-label="result ? `Landed on ${result.label}` : 'Prize wheel'">
            <g
              :style="{ transform: `rotate(${rotation}deg)`, transition: spinning && !reduced ? `transform ${SPIN_MS}ms cubic-bezier(0.16, 1, 0.3, 1)` : 'none' }"
            >
              <g v-for="(p, i) in prizes" :key="p.key">
                <path
                  :d="arc(i)"
                  :fill="p.key === 'jackpot' ? 'var(--lime)' : i % 2 ? 'var(--panel-2)' : 'var(--panel)'"
                  stroke="var(--line)"
                  stroke-width="0.6"
                />
                <text
                  :transform="`rotate(${(i + 0.5) * slice}) translate(0 -58) rotate(90)`"
                  text-anchor="middle"
                  dominant-baseline="middle"
                  class="font-mono uppercase"
                  :fill="p.key === 'jackpot' ? 'var(--bg)' : 'var(--ink)'"
                  font-size="6.2"
                  letter-spacing="0.3"
                >{{ short(p.label).slice(0, 16) }}</text>
              </g>
            </g>
            <circle r="14" fill="var(--bg)" stroke="var(--lime)" stroke-width="1.2" />
            <text text-anchor="middle" dominant-baseline="middle" class="font-head" font-size="7" font-weight="700" fill="var(--lime)">HC</text>
            <path d="M0 -92 L-6 -106 L6 -106 Z" fill="var(--lime)" />
          </svg>
        </div>

        <div class="grid gap-5">
          <PlayGate :me="me" :play="play" :loading="loading" action="spin">
            <template #default="{ play: p }">
              <HcPanel :spotlight="false" class="p-5 md:p-6">
                <template v-if="!p.holder">
                  <p class="font-head text-2xl font-bold uppercase italic text-ink">Holders only.</p>
                  <p class="mt-2 text-sm text-muted">
                    The wheel is for Hood Cabals holders. <NuxtLink to="/me" class="text-lime hover:underline">Link the wallet that holds one</NuxtLink>.
                  </p>
                </template>
                <template v-else>
                  <div class="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p class="hc-label !text-[0.6rem] text-muted">Today</p>
                      <p class="mt-1 font-head text-3xl font-bold text-ink">{{ (state?.max ?? 3) - (state?.used ?? 0) }} <span class="text-base text-muted">of {{ state?.max ?? 3 }} left</span></p>
                      <p class="mt-1 font-mono text-xs text-muted">{{ formatInt(p.xp) }} XP</p>
                    </div>
                    <HcButton v-if="state?.nextCost !== null" :label="buttonLabel" :disabled="spinning" @click="spinNow" />
                    <p v-else class="font-mono text-xs uppercase tracking-widest text-muted">All spins used · free one at 00:00 UTC</p>
                  </div>
                  <p v-if="error" class="mt-4 text-sm text-down" role="alert">{{ error }}</p>
                  <div v-if="result" class="mt-5 border-t border-line-soft pt-5" aria-live="polite">
                    <p class="hc-label !text-[0.6rem] text-lime">You won</p>
                    <p class="mt-1 font-head text-2xl font-bold text-ink">{{ result.label }}</p>
                    <p class="mt-1 text-sm text-muted">{{ result.detail }}<template v-if="result.rankUp"> Rank up: {{ result.rankUp }}.</template></p>
                  </div>
                </template>
              </HcPanel>
            </template>
          </PlayGate>

          <HcPanel :spotlight="false" class="p-5 md:p-6">
            <p class="hc-label !text-[0.6rem] text-muted">Odds</p>
            <ul class="mt-3 grid gap-1.5 font-mono text-xs">
              <li v-for="p in prizes" :key="p.key" class="flex items-center justify-between gap-3">
                <span :class="p.key === 'jackpot' ? 'text-lime' : 'text-ink'">{{ short(p.label) }}</span>
                <span class="text-muted">{{ ((p.weight / totalWeight) * 100).toFixed(0) }}%</span>
              </li>
            </ul>
            <p class="mt-4 text-[0.75rem] text-muted">
              Spins today: free, then {{ costs.slice(1).map((c) => `${formatInt(c)} XP`).join(', then ') }}. Resets at 00:00 UTC.
            </p>
          </HcPanel>
        </div>
      </div>
    </div>
  </section>
</template>
