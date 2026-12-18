<template>
  <HcPanel v-reveal class="flex flex-col justify-between gap-6 p-6 md:p-8 lg:grid lg:grid-cols-[1.4fr_1fr] lg:items-center lg:gap-12">
    <div>
      <p class="hc-label flex items-center gap-2 text-lime"><IconTelegram class="size-4" /> Runs in Telegram</p>
      <p class="mt-4 font-head text-2xl font-bold uppercase italic leading-tight text-ink md:text-3xl">
        All of it lives in <span class="text-lime">@HoodCabalsBot</span>.
      </p>
      <p class="mt-3 text-sm leading-relaxed text-muted">
        Check in, run missions, stake, spin and climb the board from your phone. Open the bot and type the first command.
      </p>
    </div>
    <div class="flex flex-col gap-4">
      <div class="hc-sub px-4 py-3 font-mono text-sm">
        <span class="text-muted">&gt;</span> <span class="text-lime">/start</span><span class="caret" aria-hidden="true" />
      </div>
      <HcButton :href="LINKS.telegram" label="Open the bot" size="lg" class="w-full" />
    </div>
  </HcPanel>
</template>

<style scoped>
.caret {
  display: inline-block;
  width: 0.55em;
  height: 1em;
  margin-left: 0.2em;
  vertical-align: -0.15em;
  background: var(--lime);
  animation: blink 1s steps(1) infinite;
}
@keyframes blink { 50% { opacity: 0; } }
</style>
