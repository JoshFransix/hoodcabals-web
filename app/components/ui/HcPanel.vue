<script setup lang="ts">
// Chamfered panel with lime hairline. On hover (mouse only):
//  · spotlight — a soft lime glow that follows the cursor (moved with transform only)
//  · sweep — a light band travels along the hairline border
const props = withDefaults(defineProps<{ as?: string; spotlight?: boolean; sweep?: boolean }>(), {
  as: 'div',
  spotlight: true,
  sweep: true,
})

const el = ref<HTMLElement>()
const spot = ref<HTMLElement>()
let raf = 0
let x = 0
let y = 0

function onMove(e: PointerEvent) {
  const r = el.value!.getBoundingClientRect()
  x = e.clientX - r.left
  y = e.clientY - r.top
  if (raf) return
  raf = requestAnimationFrame(() => {
    raf = 0
    if (spot.value) spot.value.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`
  })
}

onMounted(() => {
  if (props.spotlight && hasFinePointer()) el.value?.addEventListener('pointermove', onMove, { passive: true })
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  el.value?.removeEventListener('pointermove', onMove)
})
</script>

<template>
  <component :is="as" ref="el" class="hc-panel hc-frame">
    <span v-if="sweep" class="hc-panel__sweep" aria-hidden="true" />
    <span v-if="spotlight" ref="spot" class="hc-panel__spot" aria-hidden="true" />
    <slot />
  </component>
</template>

<style scoped>
/* clip-path hides overflow visually but not for layout; this stops the spotlight widening the page */
.hc-panel { overflow: hidden; }
/* paint order inside the frame: frame line (bg) → sweep (-2) → fill (::before, -1) → spotlight (-1, later) → content */
.hc-panel__sweep {
  position: absolute;
  inset: 0;
  z-index: -2;
  background: linear-gradient(100deg, transparent 30%, var(--lime-glow) 50%, transparent 70%);
  transform: translateX(-110%);
  pointer-events: none;
}
.hc-panel__spot {
  position: absolute;
  left: 0;
  top: 0;
  z-index: -1;
  width: 460px;
  height: 460px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(183, 255, 0, 0.11), rgba(183, 255, 0, 0.03) 40%, transparent 68%);
  opacity: 0;
  transition: opacity 0.5s var(--ease);
  pointer-events: none;
  will-change: transform;
}
@media (hover: hover) and (pointer: fine) {
  .hc-panel:hover .hc-panel__sweep {
    transform: translateX(110%);
    transition: transform 1.3s var(--ease);
  }
  .hc-panel:hover .hc-panel__spot { opacity: 1; }
}
</style>
