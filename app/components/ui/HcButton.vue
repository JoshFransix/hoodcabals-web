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

<style scoped>
/* in the components layer so Tailwind utilities (hidden, w-full…) can override */
@layer components {
.hc-btn {
  position: relative;
  display: inline-flex;
  font-family: var(--font-head);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  transition: transform 0.45s var(--ease);
  -webkit-tap-highlight-color: transparent;
}
/* glow lives outside the clip-path; only its opacity animates */
.hc-btn::before {
  content: '';
  position: absolute;
  inset: 4px;
  background: var(--lime);
  filter: blur(18px);
  opacity: 0;
  transition: opacity 0.45s var(--ease);
  pointer-events: none;
}
.hc-btn__face {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  width: 100%;
  justify-content: center;
}
.hc-btn--sm .hc-btn__face { min-height: 38px; padding: 0 1rem; font-size: 0.74rem; }
.hc-btn--md .hc-btn__face { min-height: 48px; padding: 0 1.5rem; font-size: 0.86rem; }
.hc-btn--lg .hc-btn__face { min-height: 56px; padding: 0 1.9rem; font-size: 0.95rem; }

.hc-btn--primary .hc-btn__face {
  background: linear-gradient(180deg, var(--lime-glow), var(--lime) 55%);
  color: var(--bg);
}
.hc-btn--ghost .hc-btn__face {
  --frame-line: var(--line-strong);
  --frame-fill: #070907; /* must be opaque: the frame's line colour sits behind it */
  --frame-c: var(--chamfer-sm);
  color: var(--ink);
}

.hc-btn__arrow { width: 1.05em; height: 1.05em; transition: transform 0.45s var(--ease); }

@media (hover: hover) {
  .hc-btn:hover { transform: translateY(-1px) skewX(-6deg); }
  .hc-btn--primary:hover::before { opacity: 0.55; }
  .hc-btn--ghost:hover::before { opacity: 0.18; }
  .hc-btn--ghost:hover .hc-btn__face { --frame-line: var(--lime); --frame-fill: #0f1608; }
  .hc-btn:hover .hc-btn__arrow { transform: translateX(4px); }
}
.hc-btn:active { transform: translateY(1px) skewX(-6deg) scale(0.98); }
}
</style>
