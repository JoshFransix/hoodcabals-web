<script setup lang="ts">
import { previewShop } from '~/data/preview'
</script>

<template>
  <NetworkCard title="The Cabal Shop" subtitle="Spend your XP" icon="/brand/icon-shop.svg">
    <p class="text-sm text-muted">Exclusive items. Premium access. Show your loyalty.</p>
    <ul class="mt-5 grid grid-cols-3 gap-3">
      <li v-for="item in previewShop" :key="item.name" class="item hc-sub group flex flex-col items-center p-3 text-center md:p-4">
        <span class="grid size-14 place-items-center text-lime transition-transform duration-500 ease-liquid group-hover:-translate-y-1 md:size-16">
          <MaskIcon :src="item.icon" class="size-10 drop-shadow-[0_0_10px_rgba(183,255,0,0.5)] md:size-12" />
        </span>
        <p class="mt-2 font-head text-xs font-bold leading-tight text-ink md:text-sm">{{ item.name }}</p>
        <p class="mt-1 text-[0.65rem] leading-snug text-muted">{{ item.sub }}</p>
        <p class="mt-auto w-full pt-3 border border-line px-1 py-1 font-mono text-[0.68rem] text-lime md:text-xs">{{ formatInt(item.cost) }} XP</p>
      </li>
    </ul>
  </NetworkCard>
</template>

<style scoped>
.item { transition: border-color 0.4s var(--ease); }
.item:hover { border-color: var(--line); }
</style>
