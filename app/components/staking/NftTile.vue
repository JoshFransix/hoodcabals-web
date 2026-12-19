<script setup lang="ts">
defineProps<{ nft: StakingNft; selected: boolean; disabled?: boolean; note?: string }>()
defineEmits<{ toggle: [] }>()
</script>

<template>
  <button
    type="button"
    class="tile hc-sub group relative flex flex-col text-left"
    :class="{ 'tile--on': selected }"
    :disabled="disabled"
    :aria-pressed="selected"
    @click="$emit('toggle')"
  >
    <span class="relative block aspect-square overflow-hidden bg-bg">
      <img v-if="nft.image" :src="nft.image" :alt="nft.name ?? `Hood Cabal #${nft.id}`" loading="lazy" class="size-full object-cover" />
      <span v-else class="grid size-full place-items-center">
        <img src="/brand/logo-mark.svg" alt="" width="48" height="48" class="size-12 opacity-50" />
      </span>
      <span class="check" aria-hidden="true">{{ selected ? '✓' : '' }}</span>
    </span>
    <span class="flex items-center justify-between gap-2 px-2.5 py-2">
      <span class="font-mono text-xs text-ink">#{{ nft.id }}</span>
      <span v-if="note" class="truncate font-mono text-[0.6rem] uppercase tracking-wider text-muted">{{ note }}</span>
    </span>
  </button>
</template>

<style scoped>
.tile { border: 1px solid var(--line-soft); transition: border-color 0.3s var(--ease); }
.tile:hover:not(:disabled) { border-color: var(--line-strong); }
.tile--on { border-color: var(--lime); }
.tile:disabled { cursor: not-allowed; opacity: 0.55; }
.check {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  display: grid;
  place-items: center;
  width: 1.4rem;
  height: 1.4rem;
  border: 1px solid var(--line-strong);
  background: rgba(5, 6, 5, 0.75);
  color: var(--bg);
  font-size: 0.75rem;
  font-weight: 700;
}
.tile--on .check { border-color: var(--lime); background: var(--lime); }
</style>
