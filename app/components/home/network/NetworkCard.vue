<script setup lang="ts">
// Frame for each Network preview: mockup-style header bar ("THE DOSSIER — Your profile") + PREVIEW tag.
// No h-full: grid rows already stretch cards to equal height (h-full pinned rows to the shorter card).
defineProps<{ title: string; subtitle: string; icon: string; center?: boolean }>()
</script>

<template>
  <HcPanel v-reveal class="flex flex-col">
    <div class="flex items-center justify-between gap-3 border-b border-line-soft px-5 py-3.5 md:px-6">
      <h3 class="flex min-w-0 items-center gap-2.5 font-head text-[0.95rem] font-bold uppercase italic text-lime md:text-base">
        <MaskIcon :src="icon" class="size-5" />
        <span class="truncate">{{ title }} <span class="hidden font-semibold normal-case text-ink/90 sm:inline">— {{ subtitle }}</span></span>
      </h3>
      <span class="shrink-0 border border-line px-2 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-muted" title="Sample data — the real thing lives in the bot">
        Preview
      </span>
    </div>
    <div class="flex flex-1 flex-col p-5 md:p-6" :class="{ 'justify-center': center }">
      <slot />
    </div>
  </HcPanel>
</template>
