<script setup lang="ts">
// Sample raffle. "Buy ticket" works locally so visitors can feel the weighted odds.
import { previewRaffle as r } from '~/data/preview'

const mine = ref(0)
const totalTickets = computed(() => r.tickets + mine.value)
const odds = computed(() => (mine.value ? (mine.value / totalTickets.value) * 100 : 0))
const spent = computed(() => mine.value * r.ticketXp)

function buy() {
  if (mine.value < r.maxTickets) mine.value++
}
</script>

<template>
  <NetworkCard title="Raffles" subtitle="Spend XP, win the drop" icon="/assets/icons/crown.svg">
    <div class="hc-sub relative overflow-hidden p-4">
      <img src="/assets/icons/crown.svg" alt="" aria-hidden="true" class="pointer-events-none absolute -right-3 -top-3 size-24 opacity-[0.07] invert" />
      <p class="hc-label !text-[0.6rem] text-muted">Prize</p>
      <p class="mt-1 font-head text-xl font-bold text-ink">{{ r.prize }}</p>
      <p class="text-xs text-muted">{{ r.detail }}</p>
      <div class="mt-3 flex flex-wrap gap-2 font-mono text-[0.65rem] uppercase tracking-wider">
        <span v-if="r.holdersOnly" class="border border-line px-2 py-0.5 text-lime">Holders only</span>
        <span class="border border-line-soft px-2 py-0.5 text-muted">Closes in {{ r.closes }}</span>
      </div>
    </div>

    <dl class="mt-3 grid grid-cols-3 gap-2 text-center">
      <div class="hc-sub px-2 py-3">
        <dt class="text-[0.6rem] uppercase tracking-wider text-muted">Ticket</dt>
        <dd class="mt-1 font-mono text-sm text-lime">{{ formatInt(r.ticketXp) }} XP</dd>
      </div>
      <div class="hc-sub px-2 py-3">
        <dt class="text-[0.6rem] uppercase tracking-wider text-muted">Entrants</dt>
        <dd class="mt-1 font-mono text-sm text-ink">{{ r.entrants + (mine ? 1 : 0) }}</dd>
      </div>
      <div class="hc-sub px-2 py-3">
        <dt class="text-[0.6rem] uppercase tracking-wider text-muted">Tickets</dt>
        <dd class="mt-1 font-mono text-sm text-ink">{{ formatInt(totalTickets) }}</dd>
      </div>
    </dl>

    <div class="mt-3 flex items-center gap-3">
      <button
        type="button"
        class="hc-chamfer-sm shrink-0 bg-lime px-4 py-2 font-head text-xs font-bold uppercase text-bg transition-[filter] hover:brightness-110 disabled:opacity-50"
        :disabled="mine >= r.maxTickets"
        @click="buy"
      >
        + Ticket
      </button>
      <p class="font-mono text-xs leading-snug text-muted" aria-live="polite">
        <template v-if="mine">
          <span class="text-ink">{{ mine }}</span> ticket{{ mine > 1 ? 's' : '' }} · {{ formatInt(spent) }} XP ·
          <span class="text-lime">{{ odds.toFixed(1) }}% to win</span>
        </template>
        <template v-else>More tickets, better odds.</template>
      </p>
    </div>

    <div class="mt-auto pt-4"><p class="border-t border-line-soft pt-3 text-[0.7rem] leading-relaxed text-muted">
      Weighted draw, one winner. If a raffle is cancelled, every ticket's XP is refunded.
    </p></div>
  </NetworkCard>
</template>
