<script setup lang="ts">
// Counts from 0 to `value` the first time it scrolls into view (or when data arrives while visible).
// The final value is rendered invisibly underneath to reserve width, so nothing shifts while counting.
import type gsapType from 'gsap'

const props = withDefaults(
  defineProps<{ value: number; format?: (n: number) => string; duration?: number }>(),
  { format: (n: number) => Math.round(n).toLocaleString('en-US'), duration: 1.8 },
)

const el = ref<HTMLElement>()
const current = ref(props.value)
let inView = false
let tween: gsap.core.Tween | undefined
let trigger: ScrollTrigger | undefined

function play() {
  const { $gsap } = useNuxtApp()
  const gsap = $gsap as typeof gsapType
  tween?.kill()
  const obj = { n: 0 }
  current.value = 0
  tween = gsap.to(obj, {
    n: props.value,
    duration: props.duration,
    ease: 'expo.out',
    onUpdate: () => (current.value = obj.n),
    onComplete: () => (current.value = props.value),
  })
}

watch(
  () => props.value,
  (v) => {
    if (prefersReducedMotion() || !import.meta.client) current.value = v
    else if (inView) play()
  },
)

onMounted(() => {
  if (prefersReducedMotion()) return
  const { $ScrollTrigger } = useNuxtApp()
  current.value = 0
  trigger = ($ScrollTrigger as typeof ScrollTrigger).create({
    trigger: el.value!,
    start: 'top 92%',
    once: true,
    onEnter: () => {
      inView = true
      play()
    },
  })
})
onBeforeUnmount(() => {
  tween?.kill()
  trigger?.kill()
})
</script>

<template>
  <span ref="el" class="inline-grid tabular-nums">
    <span class="sr-only">{{ format(value) }}</span>
    <span aria-hidden="true" class="invisible [grid-area:1/1]">{{ format(value) }}</span>
    <span aria-hidden="true" class="[grid-area:1/1]">{{ format(current) }}</span>
  </span>
</template>
