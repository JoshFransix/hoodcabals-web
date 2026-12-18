<script setup lang="ts">
useSeoMeta({ title: 'HOOD CABALS — An intelligence network for the people' })
</script>

<template>
  <div>
    <HeroSection />
    <StatsStrip />
    <!-- Server-rendered as usual; each section hydrates and lays out only as it nears the viewport -->
    <LazyNetworkSection hydrate-on-visible class="hc-offscreen" />
    <LazyCabalsSection hydrate-on-visible class="hc-offscreen" />
    <LazyRanksSection hydrate-on-visible class="hc-offscreen" />
    <LazyLoreSection hydrate-on-visible class="hc-offscreen" />
    <LazyOperationsSection hydrate-on-visible class="hc-offscreen" />
  </div>
</template>
