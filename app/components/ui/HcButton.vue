<script setup lang="ts">
// Primary = solid lime / black text. Ghost = lime hairline. Both chamfered.
// Hover: glow (opacity-only layer, outside the clip), slight skew, decrypt text.
const props = withDefaults(
  defineProps<{
    label: string
    href?: string
    to?: string
    variant?: 'primary' | 'ghost'
    size?: 'sm' | 'md' | 'lg'
    arrow?: boolean
  }>(),
  { variant: 'primary', size: 'md', arrow: undefined },
)

const isExternal = computed(() => !!props.href && /^https?:\/\//.test(props.href))
const showArrow = computed(() => props.arrow ?? props.variant === 'primary')
const tag = computed(() => (props.to ? resolveComponent('NuxtLink') : props.href ? 'a' : 'button'))
const attrs = computed(() => {
  if (props.to) return { to: props.to }
  if (props.href) return isExternal.value ? { href: props.href, target: '_blank', rel: 'noopener' } : { href: props.href }
  return { type: 'button' }
})
</script>

<template>
  <component :is="tag" v-bind="attrs" class="hc-btn group" :class="[`hc-btn--${variant}`, `hc-btn--${size}`]">
    <span class="hc-btn__face" :class="variant === 'ghost' ? 'hc-frame' : 'hc-chamfer-sm'">
      <slot name="icon" />
      <ScrambleText :text="label" />
      <IconArrow v-if="showArrow" class="hc-btn__arrow" />
    </span>
  </component>
</template>

