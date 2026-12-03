<script setup lang="ts">
// A blacked-out phrase. The bar slides away on hover or keyboard focus; tap toggles it on touch.
// The words are always in the DOM, so screen readers read them as normal text.
const open = ref(false)
</script>

<template>
  <button
    type="button"
    class="redacted relative inline whitespace-nowrap text-lime"
    :class="{ 'is-open': open }"
    :aria-pressed="open"
    @click="open = !open"
  >
    <slot />
    <span class="bar" aria-hidden="true" />
  </button>
</template>

<style scoped>
.redacted { font: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.bar {
  position: absolute;
  inset: 0.12em -0.15em;
  background: repeating-linear-gradient(-45deg, #1c2a0c 0 5px, #0b1006 5px 10px);
  border: 1px solid rgba(183, 255, 0, 0.28);
  transform-origin: right;
  transition: transform 0.55s var(--ease);
}
.is-open .bar,
.redacted:focus-visible .bar { transform: scaleX(0); }
@media (hover: hover) {
  .redacted:hover .bar { transform: scaleX(0); }
}
</style>
