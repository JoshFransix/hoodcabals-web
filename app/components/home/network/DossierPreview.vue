<script setup lang="ts">
import { previewDossier as d } from '~/data/preview'
</script>

<template>
  <NetworkCard title="The Dossier" subtitle="Your profile" icon="/brand/icon-dossier.svg">
    <div class="grid gap-4 sm:grid-cols-[minmax(0,10rem)_1fr] xl:grid-cols-[minmax(0,10rem)_1fr_minmax(0,12rem)]">
      <!-- identity -->
      <div class="hc-sub flex flex-col items-center p-4 text-center">
        <div class="grid size-20 place-items-center border border-line bg-bg">
          <img src="/brand/logo-mark.svg" alt="" width="64" height="64" class="size-14" />
        </div>
        <p class="mt-3 font-head font-bold text-ink">{{ d.name }}</p>
        <p class="font-mono text-[0.7rem] text-muted">@{{ d.handle }}</p>
        <span class="mt-2 bg-lime/15 px-2 py-0.5 font-head text-[0.65rem] font-bold uppercase tracking-wider text-lime">{{ d.rank.name }}</span>
        <p class="mt-3 text-[0.72rem] italic text-muted">{{ d.motto }}</p>
        <div class="mt-4 flex w-full items-center gap-2 border-t border-line-soft pt-3 text-left">
          <img :src="d.tier.icon" alt="" width="36" height="36" class="size-9" />
          <div>
            <p class="font-mono text-[0.6rem] uppercase tracking-widest text-muted">NFT tier</p>
            <p class="font-head text-sm font-bold text-lime">{{ d.tier.name }}</p>
          </div>
        </div>
      </div>

      <!-- progress -->
      <div class="flex flex-col gap-4">
        <div class="hc-sub p-4">
          <div class="flex items-center gap-4">
            <img :src="d.rank.icon" alt="" width="52" height="52" class="size-13 shrink-0" />
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
                <div>
                  <p class="hc-label !text-[0.6rem] text-muted">Rank</p>
                  <p class="font-head text-xl font-bold text-lime">{{ d.rank.name }}</p>
                </div>
                <p class="font-mono text-lg text-ink">
                  <CountUp :value="d.xp" /> <span class="text-xs text-muted">/ {{ formatInt(d.xpNext) }} XP</span>
                </p>
              </div>
              <ProgressBar class="mt-3" :value="d.xp / d.xpNext" label="XP to next rank" />
            </div>
          </div>
        </div>
        <div class="grid grid-cols-3 gap-3">
          <div v-for="c in d.counters" :key="c.label" class="hc-sub p-3">
            <p class="flex items-center gap-1.5 text-[0.62rem] leading-tight text-muted">
              <MaskIcon :src="c.icon" class="text-lime" />{{ c.label }}
            </p>
            <p class="mt-1.5 font-mono text-lg text-ink"><CountUp :value="c.value" /></p>
          </div>
        </div>
        <div class="hc-sub grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 p-4">
          <p class="hc-label !text-[0.6rem] text-muted">Reputation</p>
          <p class="text-right font-mono text-lg text-ink"><span class="mr-1 text-lime">★</span><CountUp :value="d.reputation" /></p>
          <p class="hc-label !text-[0.6rem] text-muted">Reliability</p>
          <div class="flex items-center gap-3">
            <ProgressBar :value="d.reliability" label="Reliability" />
            <span class="font-mono text-sm text-ink">{{ Math.round(d.reliability * 100) }}%</span>
          </div>
        </div>
      </div>

      <!-- activity -->
      <div class="hc-sub p-4 sm:col-span-2 xl:col-span-1">
        <p class="hc-label !text-[0.6rem] text-muted">Activity feed</p>
        <ul class="mt-3 space-y-3">
          <li v-for="a in d.activity" :key="a.what" class="flex items-start gap-3">
            <span class="mt-1 size-1.5 shrink-0 bg-lime shadow-[0_0_8px_var(--lime)]" aria-hidden="true" />
            <div>
              <p class="font-mono text-sm text-lime">{{ a.delta }}</p>
              <p class="text-xs text-ink">{{ a.what }}</p>
              <p class="font-mono text-[0.65rem] text-muted">{{ a.when }}</p>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </NetworkCard>
</template>

