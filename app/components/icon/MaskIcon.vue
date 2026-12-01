<script setup lang="ts">
// Any single-colour SVG, tinted with the current text colour (CSS mask), so it follows hover/active states.
defineProps<{ src: string }>()
</script>

<template>
  <span
    aria-hidden="true"
    class="inline-block size-[1.15em] shrink-0 bg-current"
    :style="{
      maskImage: `url(${src})`,
      WebkitMaskImage: `url(${src})`,
      maskSize: 'contain',
      WebkitMaskSize: 'contain',
      maskRepeat: 'no-repeat',
      WebkitMaskRepeat: 'no-repeat',
      maskPosition: 'center',
      WebkitMaskPosition: 'center',
    }"
  />
</template>
