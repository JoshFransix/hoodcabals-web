<script setup lang="ts">
// Sample gift box. "Open" rolls the bot's real mystery weights, once, like the bot.
import type gsapType from 'gsap'
import { previewGiftBox as g } from '~/data/preview'

const rules = useCabalRules()
const giftMystery = computed(() => rules.value.giftMystery)

const box = ref<HTMLElement>()
const result = ref<string | null>(null)
const opening = ref(false)

function roll() {
  const total = giftMystery.value.reduce((s, m) => s + m.weight, 0)
  let n = Math.random() * total
  for (const m of giftMystery.value) if ((n -= m.weight) < 0) return m.label
  return giftMystery.value[0]!.label
}

function open() {
  if (result.value || opening.value) return
  const prize = roll()
  if (prefersReducedMotion()) {
    result.value = prize
    return
  }
  opening.value = true
  const gsap = useNuxtApp().$gsap as typeof gsapType
  gsap
    .timeline({ onComplete: () => { opening.value = false; result.value = prize } })
    .to(box.value!, { rotate: -7, duration: 0.07, repeat: 5, yoyo: true, ease: 'power1.inOut' })
    .to(box.value!, { rotate: 0, scale: 1.12, duration: 0.25, ease: 'back.out(3)' })
    .to(box.value!, { scale: 1, duration: 0.4, ease: 'expo.out' })
}
</script>

<template>
  <NetworkCard title="Gift boxes" subtitle="Drops from the team" icon="/assets/icons/reputation.svg">
    <div class="grid items-center gap-5 sm:grid-cols-[auto_1fr]">
      <button
        type="button"
        class="group mx-auto grid place-items-center"
        :aria-label="result ? `Opened: ${result}` : 'Open the sample gift box'"
        :disabled="!!result || opening"
        @click="open"
      >
        <span ref="box" class="relative grid size-28 place-items-center border border-line bg-bg transition-colors group-hover:border-lime md:size-32">
          <span class="absolute inset-0 [background:radial-gradient(circle,rgba(183,255,0,0.18),transparent_70%)]" aria-hidden="true" />
          <MaskIcon :src="result ? '/assets/icons/reputation.svg' : '/assets/icons/hci.svg'" class="size-14 text-lime drop-shadow-[0_0_12px_rgba(183,255,0,0.6)]" />
        </span>
        <span class="mt-3 font-head text-xs font-bold uppercase tracking-wider" :class="result ? 'text-lime' : 'text-ink'">
          {{ opening ? 'Opening…' : result ? result : 'Tap to open' }}
        </span>
      </button>

      <div>
        <p class="font-head text-lg font-bold text-ink">{{ g.label }}</p>
        <div class="mt-2 flex flex-wrap gap-2 font-mono text-[0.65rem] uppercase tracking-wider">
          <span v-if="g.holdersOnly" class="border border-line px-2 py-0.5 text-lime">Holders only</span>
          <span class="border border-line-soft px-2 py-0.5 text-muted">{{ g.claimed }}/{{ g.claimLimit }} opened</span>
          <span class="border border-line-soft px-2 py-0.5 text-muted">Expires {{ g.expires }}</span>
        </div>
        <p class="hc-label mt-4 !text-[0.6rem] text-muted">Mystery pull</p>
        <ul class="mt-2 grid grid-cols-2 gap-x-4 gap-y-1">
          <li v-for="m in giftMystery" :key="m.label" class="flex justify-between gap-2 text-[0.72rem]">
            <span class="text-ink">{{ m.label }}</span><span class="font-mono text-muted">{{ m.weight }}%</span>
          </li>
        </ul>
      </div>
    </div>
    <div class="mt-auto pt-4"><p class="border-t border-line-soft pt-3 text-[0.7rem] leading-relaxed text-muted">
      Each box opens once per member: a set XP amount or a mystery pull. Some are holders only, some have a claim limit or expiry.
    </p></div>
  </NetworkCard>
</template>
