<script setup lang="ts">
// Five ranks on a line, plus an XP slider: drag it and the ladder lights up to that rank,
// with the progress line filling through each band (same thresholds as the bot).
const rules = useCabalRules()
const RANKS = computed(() => rules.value.ranks)

const MAX = 50000
const xp = ref(8420)
const idx = computed(() => rules.value.rankIndex(xp.value))
const current = computed(() => RANKS.value[idx.value]!)
const next = computed(() => RANKS.value[idx.value + 1])

// 0..1 along the line: nodes sit at i/4, filling through each band
const along = computed(() => {
  if (!next.value) return 1
  const band = (xp.value - current.value.min) / (next.value.min - current.value.min)
  return Math.min(1, (idx.value + band) / (RANKS.value.length - 1))
})
const bandProgress = computed(() => (next.value ? (xp.value - current.value.min) / (next.value.min - current.value.min) : 1))
</script>

<template>
  <div>
    <!-- ladder -->
    <div class="relative">
      <!-- connector line through the badge centres (desktop) -->
      <div class="absolute left-[10%] right-[10%] top-[2.75rem] hidden h-px bg-line lg:block" aria-hidden="true">
        <div class="h-full origin-left bg-lime shadow-[0_0_10px_var(--lime)] transition-transform duration-700 ease-liquid" :style="{ transform: `scaleX(${along})` }" />
      </div>

      <ol v-reveal="{ children: true }" class="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
        <li
          v-for="(r, i) in RANKS"
          :key="r.id"
          class="rank relative flex items-center gap-4 border p-4 transition-colors duration-500 lg:flex-col lg:border-0 lg:p-0 lg:text-center"
          :class="[i <= idx ? 'border-line' : 'border-line-soft', { 'is-on': i <= idx, 'is-current': i === idx }]"
        >
          <span class="badge relative grid size-[5.5rem] shrink-0 place-items-center">
            <img :src="r.icon" :alt="`${r.name} rank badge`" width="80" height="80" class="size-20" />
          </span>
          <div class="lg:mt-3">
            <p class="font-mono text-[0.65rem] tracking-[0.2em] text-lime-dim">RANK 0{{ i + 1 }}</p>
            <p class="font-head text-xl font-bold uppercase" :class="i <= idx ? 'text-ink' : 'text-muted'">{{ r.name }}</p>
            <p class="font-mono text-sm" :class="i <= idx ? 'text-lime' : 'text-muted'">{{ formatInt(r.min) }} XP</p>
            <p class="mt-1 text-xs italic text-muted">{{ r.line }}</p>
          </div>
        </li>
      </ol>
    </div>

    <!-- simulator -->
    <div v-reveal class="hc-sub mt-8 p-5 md:mt-10 md:p-6">
      <div class="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <label for="xp-sim" class="hc-label !text-[0.62rem] text-muted">Try it · drag your XP</label>
        <p class="font-mono text-sm text-muted" aria-live="polite">
          <span class="text-2xl text-ink">{{ formatInt(xp) }}</span> XP →
          <span class="font-head text-lg font-bold uppercase text-lime">{{ current.name }}</span>
          <template v-if="next"> · {{ formatInt(next.min - xp) }} to {{ next.name }}</template>
          <template v-else> · top rank</template>
        </p>
      </div>
      <input
        id="xp-sim"
        v-model.number="xp"
        type="range"
        min="0"
        :max="MAX"
        step="10"
        class="xp-range mt-4 w-full"
        :style="{ '--fill': `${(xp / MAX) * 100}%` }"
        :aria-valuetext="`${formatInt(xp)} XP, ${current.name}`"
      />
      <div class="mt-2 flex justify-between font-mono text-[0.65rem] text-muted">
        <span>0</span><span>50,000 XP</span>
      </div>
      <div class="mt-4">
        <p class="mb-2 font-mono text-[0.65rem] uppercase tracking-[0.15em] text-muted">
          {{ next ? `Progress to ${next.name} · ${Math.floor(bandProgress * 100)}%` : 'Top rank reached' }}
        </p>
        <ProgressBar :value="bandProgress" :label="next ? `Progress to ${next.name}` : 'Top rank'" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.badge::before {
  content: '';
  position: absolute;
  inset: 8%;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(183, 255, 0, 0.35), transparent 70%);
  opacity: 0;
  transform: scale(0.6);
  transition: opacity 0.6s var(--ease), transform 0.6s var(--ease);
}
.badge img { filter: grayscale(1) brightness(0.55); transition: filter 0.6s var(--ease), transform 0.6s var(--ease); }
.is-on .badge img { filter: none; }
.is-current .badge::before { opacity: 1; transform: scale(1.15); }
.is-current .badge img { transform: scale(1.08); }
/* the connector sits behind the badges; give them the page colour so the line doesn't show through */
@media (min-width: 1024px) {
  .badge { background: var(--bg); border-radius: 50%; }
}

.xp-range {
  -webkit-appearance: none;
  appearance: none;
  height: 6px;
  background: linear-gradient(90deg, var(--lime-dim), var(--lime)) 0 / var(--fill) 100% no-repeat, var(--line-soft);
  cursor: pointer;
}
.xp-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 22px;
  height: 22px;
  background: var(--lime);
  clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%);
  box-shadow: 0 0 14px var(--lime);
}
.xp-range::-moz-range-thumb {
  width: 22px;
  height: 22px;
  border: 0;
  background: var(--lime);
  clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%);
}
</style>
