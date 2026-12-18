<script setup lang="ts">
import { HOLDER_PERKS } from '~/data/tiers'

const rules = useCabalRules()

// shares the cached /api/collection request with the stats strip
const { data } = useFetch<CollectionStats>('/api/collection', { server: false, lazy: true })
const floor = computed(() => {
  const f = data.value?.floor
  return f?.value != null ? `${fixedFormatter(decimalsFor(f.value))(f.value)} ${f.symbol}` : null
})
</script>

<template>
  <section id="cabals" aria-labelledby="cabals-title" class="relative py-20 md:py-28">
    <div class="hc-container">
      <SectionHeading id="cabals-title" index="02" eyebrow="The Cabals" title="Hold more." accent="Go deeper.">
        Your tier is set by how many Hood Cabals you hold on Robinhood Chain. Link your wallet in the bot with
        <code class="font-mono text-lime">/link</code> and it lets you into your rooms. Holdings are re-checked every
        day: drop below a tier and you leave its room.
      </SectionHeading>

      <div v-reveal="{ children: true }" class="grid gap-4 md:grid-cols-2 md:gap-5 xl:grid-cols-4">
        <TierCard v-for="(tier, i) in rules.tiers" :key="tier.id" :tier="tier" :index="i" />
      </div>

      <!-- every holder -->
      <div class="mt-12 md:mt-16">
        <p v-reveal class="hc-label flex items-center gap-3 text-lime">
          Every holder also gets
          <span class="h-px w-12 bg-gradient-to-r from-lime to-transparent" aria-hidden="true" />
        </p>
        <ul v-reveal="{ children: true }" class="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <li v-for="p in HOLDER_PERKS" :key="p.title" class="hc-sub flex gap-3 p-4">
            <MaskIcon :src="p.icon" class="mt-0.5 size-5 text-lime" />
            <div>
              <p class="font-head text-sm font-bold text-ink">{{ p.title }}</p>
              <p class="mt-1 text-[0.8rem] leading-relaxed text-muted">{{ p.text }}</p>
            </div>
          </li>
        </ul>
      </div>

      <!-- get in -->
      <HcPanel v-reveal class="mt-12 md:mt-16">
        <div class="flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between md:p-8">
          <div>
            <p class="font-head text-2xl font-bold uppercase italic leading-tight text-ink md:text-3xl">
              Not holding yet? <span class="text-lime">Pick one up.</span>
            </p>
            <p class="mt-2 text-sm text-muted">
              The collection trades on OpenSea<template v-if="floor">, floor <span class="font-mono text-ink">{{ floor }}</span></template>.
              Then link your wallet in the bot.
            </p>
          </div>
          <div class="flex flex-col gap-3 sm:flex-row">
            <HcButton :href="LINKS.opensea" label="Buy on OpenSea" size="lg" />
            <HcButton :href="LINKS.telegram" label="Link in the bot" variant="ghost" size="lg" :arrow="false" />
          </div>
        </div>
      </HcPanel>
    </div>
  </section>
</template>
