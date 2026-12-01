<script setup lang="ts">
// Lime bar that fills (scaleX — transform only) the first time it scrolls into view.
import type gsapType from 'gsap'
const props = defineProps<{ value: number; label?: string }>() // value 0..1

const fill = ref<HTMLElement>()
let tween: gsap.core.Tween | undefined

onMounted(() => {
  if (prefersReducedMotion()) return
  const gsap = useNuxtApp().$gsap as typeof gsapType
  tween = gsap.fromTo(fill.value!, { scaleX: 0 }, {
    scaleX: Math.min(1, props.value), duration: 1.6, ease: 'expo.out',
    scrollTrigger: { trigger: fill.value!, start: 'top 92%', once: true },
  })
})
onBeforeUnmount(() => { tween?.scrollTrigger?.kill(); tween?.kill() })
</script>

<template>
  <div class="h-1.5 w-full bg-line-soft" role="progressbar" :aria-valuenow="Math.round(value * 100)" aria-valuemin="0" aria-valuemax="100" :aria-label="label">
    <div ref="fill" class="h-full origin-left bg-gradient-to-r from-lime-dim to-lime shadow-[0_0_12px_rgba(183,255,0,0.5)]" :style="{ transform: `scaleX(${Math.min(1, value)})` }" />
  </div>
</template>
