<script setup lang="ts">
// Brand-kit icon tinted by the current text colour (CSS mask), so it follows hover/active states.
defineProps<{ name: NavIconName }>()
</script>

<template>
  <span
    aria-hidden="true"
    class="inline-block size-[1.15em] shrink-0 bg-current"
    :style="{ maskImage: `url(/brand/icon-${name}.svg)`, WebkitMaskImage: `url(/brand/icon-${name}.svg)`, maskSize: 'contain', WebkitMaskSize: 'contain', maskRepeat: 'no-repeat', WebkitMaskRepeat: 'no-repeat', maskPosition: 'center' }"
  />
</template>
