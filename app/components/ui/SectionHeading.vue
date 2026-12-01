<script setup lang="ts">
// Shared section header: "02 // THE NETWORK" eyebrow, italic title, optional intro.
withDefaults(defineProps<{ index?: string; eyebrow: string; title: string; accent?: string; id?: string; align?: 'left' | 'center' }>(), {
  align: 'left',
})
</script>

<template>
  <header v-reveal="{ children: true }" class="mb-10 md:mb-14" :class="align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'">
    <p class="hc-label flex items-center gap-3 text-lime" :class="{ 'justify-center': align === 'center' }">
      <span v-if="index" class="font-mono tracking-normal text-lime-dim">{{ index }} //</span>
      {{ eyebrow }}
      <span class="h-px w-12 bg-gradient-to-r from-lime to-transparent" aria-hidden="true" />
    </p>
    <h2 :id="id" class="mt-4 font-head text-[2rem] font-bold uppercase italic leading-[1.02] tracking-tight text-ink sm:text-5xl md:text-[3.4rem]">
      {{ title }}<template v-if="accent">{{ ' ' }}<span class="text-lime">{{ accent }}</span></template>
    </h2>
    <p v-if="$slots.default" class="mt-5 text-base leading-relaxed text-muted md:text-lg" :class="{ 'mx-auto max-w-2xl': align === 'center' }">
      <slot />
    </p>
  </header>
</template>
