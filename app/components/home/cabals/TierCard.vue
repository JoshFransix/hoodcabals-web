<script setup lang="ts">
import { ROOMS, type Tier } from '~/data/tiers'

const props = defineProps<{ tier: Tier; index: number }>()
const apex = computed(() => props.tier.id === 'cult')
</script>

<template>
  <HcPanel class="tier flex flex-col p-5 md:p-6" :class="{ 'tier--apex': apex }">
    <div class="flex items-start justify-between gap-4">
      <img :src="tier.badge" :alt="`${tier.name} tier badge`" width="96" height="96" class="badge size-20 md:size-24" />
      <div class="text-right">
        <p class="font-mono text-4xl font-medium leading-none text-ink md:text-5xl">{{ tier.min }}<span class="text-lime">+</span></p>
        <p class="mt-1 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted">NFTs held</p>
      </div>
    </div>

    <p class="mt-5 flex items-center gap-2 font-mono text-[0.65rem] tracking-[0.2em] text-lime-dim">
      TIER 0{{ index + 1 }}
      <span v-if="apex" class="bg-lime px-1.5 py-px text-bg">TOP TIER</span>
    </p>
    <h3 class="mt-1 whitespace-nowrap font-display text-2xl uppercase leading-none tracking-wide text-ink md:text-[1.7rem] xl:text-[1.3rem] 2xl:text-[1.55rem]">
      {{ tier.name }}
    </h3>

    <!-- rooms this tier opens (cumulative) -->
    <div class="mt-5">
      <p class="hc-label !text-[0.58rem] text-muted">Rooms</p>
      <ul class="mt-2 grid grid-cols-3 gap-1.5">
        <li
          v-for="room in ROOMS"
          :key="room.id"
          class="truncate border px-1.5 py-1.5 text-center font-head text-[0.68rem] font-semibold uppercase"
          :class="tier.rooms.includes(room.id) ? 'border-lime/60 bg-lime/10 text-lime' : 'border-line-soft text-muted/40'"
          :aria-label="`${room.name} room ${tier.rooms.includes(room.id) ? 'unlocked' : 'locked'}`"
        >
          {{ room.short }}
        </li>
      </ul>
    </div>

    <ul class="mt-5 space-y-2 border-t border-line-soft pt-4">
      <li v-for="perk in tier.perks" :key="perk" class="flex items-start gap-2.5 text-sm text-ink">
        <span class="mt-[0.45em] size-1.5 shrink-0 bg-lime shadow-[0_0_8px_var(--lime)]" aria-hidden="true" />
        {{ perk }}
      </li>
    </ul>
  </HcPanel>
</template>

<style scoped>
.tier { transition: transform 0.6s var(--ease); }
.badge { transition: transform 0.8s var(--ease), filter 0.8s var(--ease); }
@media (hover: hover) {
  .tier:hover { transform: translateY(-6px); }
  .tier:hover .badge { transform: scale(1.06) rotate(-4deg); filter: drop-shadow(0 0 18px rgba(183, 255, 0, 0.45)); }
}
.tier--apex {
  --frame-line: var(--line-strong);
  --frame-fill: radial-gradient(120% 80% at 50% 0%, rgba(183, 255, 0, 0.12), transparent 60%), linear-gradient(180deg, var(--panel-2), var(--panel));
}
</style>
