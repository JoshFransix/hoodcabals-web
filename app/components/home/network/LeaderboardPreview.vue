<script setup lang="ts">
import { previewLeaderboard } from '~/data/preview'

type Board = keyof typeof previewLeaderboard
const tabs: { key: Board; label: string; unit: string }[] = [
  { key: 'xp', label: 'XP ranking', unit: 'XP' },
  { key: 'reputation', label: 'Reputation', unit: 'REP' },
  { key: 'streak', label: 'Activity streak', unit: 'DAYS' },
]
const active = ref<Board>('xp')
const unit = computed(() => tabs.find((t) => t.key === active.value)!.unit)
</script>

<template>
  <NetworkCard title="Leaderboard" subtitle="Top cabals" icon="/brand/icon-leaderboard.svg">
    <div class="flex flex-wrap gap-2" role="tablist" aria-label="Leaderboard">
      <button
        v-for="t in tabs"
        :key="t.key"
        type="button"
        role="tab"
        :aria-selected="active === t.key"
        class="border px-3 py-1.5 font-head text-xs font-semibold transition-colors duration-300"
        :class="active === t.key ? 'border-lime bg-lime/10 text-lime' : 'border-line-soft text-muted hover:border-line hover:text-ink'"
        @click="active = t.key"
      >
        {{ t.label }}
      </button>
    </div>

    <ol class="mt-4 space-y-2">
      <li v-for="(row, i) in previewLeaderboard[active]" :key="`${active}-${row.name}`" class="row hc-sub flex items-center gap-3 px-3 py-2.5" :style="{ '--i': i }">
        <span class="grid size-7 shrink-0 place-items-center font-mono text-xs" :class="i === 0 ? 'bg-lime text-bg' : 'border border-line-soft text-muted'">{{ i + 1 }}</span>
        <MaskIcon :src="i === 0 ? '/assets/icons/crown.svg' : '/assets/icons/hood-mark.svg'" class="size-5" :class="i === 0 ? 'text-lime' : 'text-muted'" />
        <span class="min-w-0 flex-1 truncate font-head text-sm font-semibold text-ink">{{ row.name }}</span>
        <span class="font-mono text-sm text-ink">{{ formatInt(row.value) }} <span class="text-[0.65rem] text-muted">{{ unit }}</span></span>
      </li>
    </ol>

    <NuxtLink
      to="/leaderboard"
      class="group mt-auto inline-flex items-center gap-1.5 self-start pt-4 font-head text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-muted transition-colors hover:text-lime"
    >
      <ScrambleText text="Full leaderboard" />
      <IconArrow class="size-3.5 transition-transform duration-500 ease-liquid group-hover:translate-x-1" />
    </NuxtLink>
  </NetworkCard>
</template>

<style scoped>
.row { animation: row-in 0.5s var(--ease) both; animation-delay: calc(var(--i) * 45ms); }
@keyframes row-in { from { opacity: 0; transform: translateY(8px); } }
</style>
