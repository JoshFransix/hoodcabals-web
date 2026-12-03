<script setup lang="ts">
useSeoMeta({ title: 'HOOD CABALS — An intelligence network for the people' })
</script>

<template>
  <div>
    <HeroSection />
    <StatsStrip />
    <NetworkSection />
    <CabalsSection />
    <RanksSection />

    <!-- TEMPORARY: next sections land here -->
    <section class="hc-container pb-24">
      <div class="hc-frame grid min-h-[40vh] place-items-center p-10 text-center">
        <p class="hc-label text-muted">Next up · Lore</p>
      </div>
    </section>
  </div>
</template>
