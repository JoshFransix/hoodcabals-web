<script setup lang="ts">
import { OPERATIONS } from '~/data/operations'
</script>

<template>
  <section id="operations" aria-labelledby="operations-title" class="relative py-20 md:py-28">
    <div class="hc-container">
      <SectionHeading id="operations-title" index="05" eyebrow="Operations" title="Tools of" accent="the trade.">
        The bot is also a full trading desk. Scan before you buy, trade Solana, EVM chains, Tron, TON and Sui from one wallet, and let it
        watch the market while you sleep. Holders get in by linking a wallet; anyone else needs an access code from a holder.
      </SectionHeading>

      <ul v-reveal="{ children: true }" class="grid gap-4 sm:grid-cols-2 md:gap-5 xl:grid-cols-4">
        <li v-for="op in OPERATIONS" :key="op.title" class="op hc-sub group flex flex-col p-5">
          <div class="flex items-start justify-between gap-3">
            <span class="grid size-11 place-items-center border border-line-soft text-lime transition-colors duration-500 group-hover:border-lime">
              <MaskIcon :src="op.icon" class="size-6" />
            </span>
            <span
              class="border px-2 py-0.5 font-mono text-[0.6rem] uppercase tracking-wider"
              :class="op.audience === 'Members' ? 'border-line-soft text-muted' : 'border-line text-lime'"
            >
              {{ op.audience }}
            </span>
          </div>
          <p class="mt-5 font-head text-lg font-bold uppercase italic leading-tight text-ink">{{ op.title }}</p>
          <p class="mt-2 text-[0.82rem] leading-relaxed text-muted">{{ op.text }}</p>
          <p class="mt-auto pt-5 font-mono text-sm"><span class="text-muted">&gt;</span> <span class="text-lime">{{ op.command }}</span></p>
        </li>
      </ul>

      <HcPanel v-reveal class="mt-12 md:mt-16">
        <div class="flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between md:p-8">
          <div>
            <p class="font-head text-2xl font-bold uppercase italic leading-tight text-ink md:text-3xl">
              Ready to <span class="text-lime">join the Cabal?</span>
            </p>
            <p class="mt-2 text-sm text-muted">Open the bot, link your holding wallet or enter an access code, and you're in.</p>
          </div>
          <div class="flex flex-col gap-3 sm:flex-row">
            <HcButton :href="LINKS.telegram" label="Open the bot" size="lg" />
            <HcButton :href="LINKS.opensea" label="Buy on OpenSea" variant="ghost" size="lg" :arrow="false" />
          </div>
        </div>
      </HcPanel>
    </div>
  </section>
</template>

<style scoped>
.op { transition: border-color 0.4s var(--ease), transform 0.5s var(--ease); }
@media (hover: hover) and (pointer: fine) {
  .op:hover { border-color: var(--line); transform: translateY(-2px); }
}
</style>
