<script setup lang="ts">
// Mark (SVG) + wordmark as real text, so it uses the loaded Unbounded webfont.
withDefaults(defineProps<{ size?: 'sm' | 'md' }>(), { size: 'md' })
</script>

<template>
  <span class="inline-flex items-center gap-2.5 select-none" :class="size === 'sm' ? 'text-[0.72rem]' : 'text-[0.82rem] md:text-[0.95rem]'">
    <img src="/brand/logo-mark.svg" alt="" width="44" height="44" :class="size === 'sm' ? 'size-8' : 'size-9 md:size-11'" />
    <span class="font-display leading-[0.92] tracking-[0.02em] text-ink">
      <span class="block">HOOD</span>{{ ' ' }}<span class="block">CABALS</span>
    </span>
  </span>
</template>
