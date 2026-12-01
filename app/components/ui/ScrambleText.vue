<script setup lang="ts">
// "Decrypt" effect: on hover/focus of the nearest link or button, characters randomise
// then resolve left → right. The real text reserves the space, so nothing shifts.
const props = withDefaults(defineProps<{ text: string; duration?: number }>(), { duration: 420 })

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&/<>_=+*'
const display = ref(props.text)
const root = ref<HTMLElement | null>(null)
let raf = 0
let host: Element | null = null

watch(() => props.text, (t) => { cancelAnimationFrame(raf); display.value = t })

function run() {
  if (prefersReducedMotion()) return
  cancelAnimationFrame(raf)
  const target = props.text
  const start = performance.now()
  let frame = 0
  const tick = (now: number) => {
    const p = Math.min(1, (now - start) / props.duration)
    const resolved = Math.floor(p * target.length)
    // swap random glyphs every other frame so it reads as flicker, not noise
    if (frame++ % 2 === 0 || p === 1) {
      display.value = [...target]
        .map((ch, i) => (ch === ' ' || i < resolved ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
        .join('')
    }
    if (p < 1) raf = requestAnimationFrame(tick)
    else display.value = target
  }
  raf = requestAnimationFrame(tick)
}

defineExpose({ run })

onMounted(() => {
  host =root.value?.closest('a, button, [data-scramble-host]') ?? root.value
  host?.addEventListener('mouseenter', run)
  host?.addEventListener('focus', run)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  host?.removeEventListener('mouseenter', run)
  host?.removeEventListener('focus', run)
})
</script>

<template>
  <span ref="root" class="relative inline-block whitespace-nowrap">
    <span class="sr-only">{{ text }}</span>
    <span aria-hidden="true" class="invisible">{{ text }}</span>
    <span aria-hidden="true" class="absolute inset-0">{{ display }}</span>
  </span>
</template>
