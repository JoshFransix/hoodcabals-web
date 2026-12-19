<script setup lang="ts">
// Sample pool. The +/- buttons show how a holder's daily share grows with what they hold.
import { previewStakePool as p } from '~/data/preview'

const held = ref(3)
const perDay = p.total / p.days
const share = computed(() => (perDay * held.value) / (p.heldByStakers + held.value))
const left = computed(() => p.total - perDay * (p.days - p.daysLeft))
</script>

<template>
  <NetworkCard title="Staking" subtitle="Get paid to hold" icon="/assets/icons/rank.svg">
    <div class="hc-sub p-4">
      <div class="flex items-baseline justify-between gap-3">
        <p class="font-head text-xl font-bold text-ink">{{ p.collection }} pool</p>
        <p class="font-mono text-sm text-lime">{{ formatInt(p.total) }} {{ p.reward }}</p>
      </div>
      <div class="mt-3 flex flex-wrap gap-2 font-mono text-[0.65rem] uppercase tracking-wider">
        <span class="border border-line px-2 py-0.5 text-lime">No lock</span>
        <span class="border border-line-soft px-2 py-0.5 text-muted">{{ p.daysLeft }} of {{ p.days }} days left</span>
        <span class="border border-line-soft px-2 py-0.5 text-muted">{{ p.stakers }} stakers</span>
      </div>
      <div class="mt-4">
        <ProgressBar :value="left / p.total" label="Pool rewards left" />
        <p class="mt-1.5 font-mono text-[0.68rem] text-muted">{{ formatInt(left) }} {{ p.reward }} left · {{ formatInt(perDay) }} a day</p>
      </div>
    </div>

    <div class="mt-3 grid grid-cols-2 gap-2">
      <div class="hc-sub px-3 py-3">
        <p class="text-[0.6rem] uppercase tracking-wider text-muted">You hold</p>
        <div class="mt-1.5 flex items-center gap-2">
          <button type="button" class="step" aria-label="Hold one less" :disabled="held <= 1" @click="held--">−</button>
          <span class="w-8 text-center font-mono text-base text-ink" aria-live="polite">{{ held }}</span>
          <button type="button" class="step" aria-label="Hold one more" :disabled="held >= 25" @click="held++">+</button>
        </div>
      </div>
      <div class="hc-sub px-3 py-3">
        <p class="text-[0.6rem] uppercase tracking-wider text-muted">Your daily share</p>
        <p class="mt-2 font-mono text-base text-lime">+{{ formatInt(share) }} {{ p.reward }}</p>
      </div>
    </div>

    <div class="mt-auto pt-4"><p class="border-t border-line-soft pt-3 text-[0.7rem] leading-relaxed text-muted">
      Your NFTs never leave your wallet. Hold them and the pool pays out daily, split by how many each staker holds.
      Want more? <NuxtLink to="/stake" class="text-lime hover:underline">Lock them in the vault</NuxtLink> for daily XP and double pool weight.
    </p></div>
  </NetworkCard>
</template>

<style scoped>
.step {
  display: grid;
  place-items: center;
  width: 1.75rem;
  height: 1.75rem;
  border: 1px solid var(--line);
  color: var(--lime);
  font-family: var(--font-mono);
  transition: border-color 0.3s var(--ease), background-color 0.3s var(--ease);
}
.step:hover:not(:disabled) { border-color: var(--lime); background: rgba(183, 255, 0, 0.08); }
.step:disabled { opacity: 0.35; }
</style>
