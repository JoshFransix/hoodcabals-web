<template>
  <!-- Site-wide atmosphere: circuit grid, lime radial glows, vignette (behind), film grain (on top). -->
  <div aria-hidden="true" class="pointer-events-none fixed inset-0 -z-10 bg-bg">
    <div class="absolute inset-0 opacity-60 [background-image:url(/brand/circuit-bg.svg)] [background-size:240px]" />
    <div class="absolute inset-0 [background:radial-gradient(60%_45%_at_85%_10%,rgba(183,255,0,0.07),transparent_70%),radial-gradient(50%_40%_at_10%_90%,rgba(183,255,0,0.05),transparent_70%)]" />
    <div class="absolute inset-0 [background:radial-gradient(120%_90%_at_50%_40%,transparent_45%,rgba(0,0,0,0.75)_100%)]" />
  </div>
  <div aria-hidden="true" class="grain pointer-events-none fixed -inset-1/2 z-[70]" />
</template>

<style scoped>
.grain {
  background-image: url(/brand/grain.svg);
  background-size: 180px;
  opacity: 0.08;
  mix-blend-mode: overlay;
  animation: grain 0.9s steps(1) infinite;
}
/* jitter the grain so it reads as film, not a static texture (transform only) */
@keyframes grain {
  0% { transform: translate(0, 0); }
  20% { transform: translate(-3%, 2%); }
  40% { transform: translate(2%, -3%); }
  60% { transform: translate(-2%, -1%); }
  80% { transform: translate(3%, 3%); }
}
</style>
