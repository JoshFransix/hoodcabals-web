<script setup lang="ts">
import type { MissionKind } from '~/data/rules'

const rules = useCabalRules()

const tabs: { key: MissionKind | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'daily', label: 'Daily' },
  { key: 'review', label: 'Reviewed' },
  { key: 'holder', label: 'Holder streaks' },
]
const active = ref<MissionKind | 'all'>('all')
const list = computed(() => rules.value.missions.filter((m) => active.value === 'all' || m.kind === active.value))
</script>

<template>
  <NetworkCard title="Missions" subtitle="Earn XP & reputation" icon="/brand/icon-missions.svg">
    <div class="relative">
      <img src="/brand/icon-missions.svg" alt="" aria-hidden="true" class="pointer-events-none absolute -right-2 -top-4 size-28 opacity-20 md:size-36" />
      <p class="max-w-xs text-sm text-muted">Complete missions to earn XP and reputation. Approved alpha and reports raise your rep; rejected or spam submissions cost it.</p>
    </div>

    <div class="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Mission type">
      <button
        v-for="t in tabs"
        :key="t.key"
        type="button"
        role="tab"
        :aria-selected="active === t.key"
        class="border px-3 py-1.5 font-head text-xs font-semibold transition-colors duration-300"
        :class="active === t.key ? 'border-lime bg-lime text-bg' : 'border-line-soft text-muted hover:border-line hover:text-ink'"
        @click="active = t.key"
      >
        {{ t.label }}
      </button>
    </div>

    <TransitionGroup tag="ul" name="row" class="relative mt-4 space-y-2.5">
      <li v-for="m in list" :key="m.title" class="hc-sub flex items-center gap-3 p-3 md:gap-4">
        <span class="grid size-10 shrink-0 place-items-center border border-line-soft text-lime">
          <MaskIcon :src="m.icon" class="size-5" />
        </span>
        <div class="min-w-0 flex-1">
          <p class="truncate font-head text-sm font-bold text-ink">{{ m.title }}</p>
          <p class="truncate text-xs text-muted">{{ m.desc }}</p>
        </div>
        <span class="hidden text-right font-mono text-sm leading-tight text-lime sm:block">
          +{{ m.xp }} XP<template v-if="m.rep"><br /><span class="text-[0.7rem] text-muted">+{{ m.rep }} rep</span></template>
        </span>
        <a
          :href="LINKS.telegram"
          target="_blank"
          rel="noopener"
          class="hc-chamfer-sm shrink-0 bg-lime px-3 py-1.5 font-head text-xs font-bold text-bg transition-[filter] hover:brightness-110"
          :aria-label="`${m.action} in the Hood Cabals bot`"
        >
          {{ m.action }}
        </a>
      </li>
    </TransitionGroup>
  </NetworkCard>
</template>

<style scoped>
.row-enter-active,
.row-leave-active { transition: opacity 0.35s var(--ease), transform 0.35s var(--ease); }
.row-enter-from,
.row-leave-to { opacity: 0; transform: translateX(-12px); }
.row-leave-active { position: absolute; left: 0; right: 0; }
.row-move { transition: transform 0.4s var(--ease); }
</style>
