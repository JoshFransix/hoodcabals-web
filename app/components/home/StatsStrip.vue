<script setup lang="ts">
// Live collection stats from /api/collection (OpenSea, cached 5 min). Nothing hard-coded:
// while loading, fixed-height placeholders; on failure, dashes.
const { data, status } = useFetch<CollectionStats>('/api/collection', { server: false, lazy: true })

const failed = computed(() => status.value === 'error')
const chainRef = ref<{ run: () => void }>()

const floorDecimals = computed(() => decimalsFor(data.value?.floor.value ?? 0))

interface Cell {
  key: string
  label: string
  icon: string
  value: number | null | undefined
  format?: (n: number) => string
  unit?: string
  note: string
}

const cells = computed<Cell[]>(() => {
  const d = data.value
  return [
    { key: 'supply', label: 'Supply', icon: '/assets/icons/hood-mark.svg', value: d?.supply, note: 'Operatives minted' },
    { key: 'holders', label: 'Holders', icon: '/assets/icons/shield.svg', value: d?.holders, note: 'Wallets in the Cabal' },
    {
      key: 'floor',
      label: 'Floor',
      icon: '/assets/icons/rank.svg',
      value: d?.floor.value,
      format: fixedFormatter(floorDecimals.value),
      unit: d?.floor.symbol,
      note: d?.floor.usd != null ? `≈ ${formatUsd(d.floor.usd)}` : 'Lowest listing',
    },
  ]
})

// decrypt the chain name when it arrives
watch(
  () => data.value?.chain.id,
  (id) => id && nextTick(() => chainRef.value?.run()),
)
</script>

<template>
  <section aria-labelledby="stats-title" class="relative z-10 pb-20 md:pb-28">
    <div class="hc-container">
      <HcPanel v-reveal class="stats">
        <h2 id="stats-title" class="sr-only">Hood Cabals collection stats</h2>

        <div class="flex items-center justify-between gap-4 border-b border-line-soft px-5 py-3 md:px-8">
          <StatusOnline :label="failed ? 'FEED OFFLINE' : 'LIVE · OPENSEA'" :class="{ '!text-muted': failed }" />
          <a
            :href="data?.openseaUrl ?? LINKS.opensea"
            target="_blank"
            rel="noopener"
            class="group inline-flex items-center gap-1.5 font-head text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-muted transition-colors hover:text-lime"
          >
            <ScrambleText text="View collection" />
            <IconArrow class="size-3.5 transition-transform duration-500 ease-liquid group-hover:translate-x-1" />
          </a>
        </div>

        <dl class="grid grid-cols-2 lg:grid-cols-4">
          <div v-for="(c, i) in cells" :key="c.key" class="cell" :class="`cell--${i}`">
            <dt class="hc-label flex items-center gap-2 !tracking-[0.24em] text-muted">
              <MaskIcon :src="c.icon" class="text-lime" />
              {{ c.label }}
            </dt>
            <dd class="value">
              <template v-if="c.value != null">
                <CountUp :value="c.value" :format="c.format" />
                <span v-if="c.unit" class="ml-1.5 text-[0.45em] font-medium text-lime">{{ c.unit }}</span>
              </template>
              <span v-else-if="failed" class="text-muted">—</span>
              <span v-else class="skeleton" aria-label="Loading" />
            </dd>
            <dd class="note">{{ c.value != null ? c.note : ' ' }}</dd>
          </div>

          <div class="cell cell--3">
            <dt class="hc-label flex items-center gap-2 !tracking-[0.24em] text-muted">
              <MaskIcon src="/assets/icons/hci.svg" class="text-lime" />
              Chain
            </dt>
            <dd class="value !text-lime">
              <ScrambleText v-if="data" ref="chainRef" :text="data.chain.id.toUpperCase()" />
              <span v-else-if="failed" class="text-muted">—</span>
              <span v-else class="skeleton" aria-label="Loading" />
            </dd>
            <dd class="note">{{ data?.chain.label ?? ' ' }}</dd>
          </div>
        </dl>
      </HcPanel>
    </div>
  </section>
</template>

<style scoped>
.cell {
  padding: 1.4rem 1.25rem 1.5rem;
  border-color: var(--line-soft);
}
@media (min-width: 768px) {
  .cell { padding: 2rem 2rem 2.1rem; }
}
/* hairline dividers: 2×2 on mobile/tablet, 1×4 on desktop */
.cell--0, .cell--2 { border-right-width: 1px; }
.cell--0, .cell--1 { border-bottom-width: 1px; }
@media (min-width: 1024px) {
  .cell--1 { border-right-width: 1px; }
  .cell--0, .cell--1 { border-bottom-width: 0; }
}

.value {
  display: flex;
  align-items: baseline;
  height: 2.6rem; /* fixed: loading → value never changes layout */
  margin-top: 0.85rem;
  font-family: var(--font-mono);
  font-weight: 500;
  font-size: clamp(1.45rem, 5.4vw, 2.3rem);
  line-height: 1;
  color: var(--ink);
  white-space: nowrap;
}
@media (min-width: 768px) {
  .value { height: 3rem; font-size: clamp(1.9rem, 2.9vw, 2.6rem); }
}
.note {
  margin-top: 0.35rem;
  font-size: 0.78rem;
  color: var(--muted);
}

.skeleton {
  align-self: center;
  display: block;
  width: 62%;
  height: 0.7em;
  background: linear-gradient(90deg, var(--line-soft), rgba(183, 255, 0, 0.2), var(--line-soft));
  background-size: 200% 100%;
  animation: shimmer 1.4s linear infinite;
}
@keyframes shimmer { to { background-position: -200% 0; } }
</style>
