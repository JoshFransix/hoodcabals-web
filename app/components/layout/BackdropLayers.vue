<template>
  <!-- Site-wide atmosphere: circuit grid, lime radial glows, vignette (behind), film grain (on top). -->
  <div aria-hidden="true" class="pointer-events-none fixed inset-0 -z-10 bg-bg">
    <div class="absolute inset-0 opacity-60 [background-image:url(/brand/circuit-bg.svg)] [background-size:240px]" />
    <div class="absolute inset-0 [background:radial-gradient(60%_45%_at_85%_10%,rgba(183,255,0,0.07),transparent_70%),radial-gradient(50%_40%_at_10%_90%,rgba(183,255,0,0.05),transparent_70%)]" />
    <div class="absolute inset-0 [background:radial-gradient(120%_90%_at_50%_40%,transparent_45%,rgba(0,0,0,0.75)_100%)]" />
  </div>
  <div aria-hidden="true" class="pointer-events-none fixed inset-0 z-[70] overflow-hidden">
    <div class="grain absolute -inset-[6%]" />
  </div>
</template>

<style scoped>
/* No blend mode: an overlay-blended layer above the page made the browser re-composite everything
   under it on each grain step. Plain low opacity reads the same on this near-black palette. */
.grain {
  background-image: url(/brand/grain.svg);
  background-size: 180px;
  opacity: 0.045;
}
/* jitter the grain so it reads as film (transform only, on its own layer); static on touch devices */
@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
  .grain {
    will-change: transform;
    animation: grain 0.9s steps(1) infinite;
  }
}
@keyframes grain {
  0% { transform: translate(0, 0); }
  20% { transform: translate(-3%, 2%); }
  40% { transform: translate(2%, -3%); }
  60% { transform: translate(-2%, -1%); }
  80% { transform: translate(3%, 3%); }
}
</style>
