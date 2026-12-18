<script setup lang="ts">
const rules = useCabalRules()

useSeoMeta({
  title: 'Leaderboard · HOOD CABALS',
  description: 'The top Hood Cabals members by XP, live from the bot.',
  ogTitle: 'Leaderboard · HOOD CABALS',
})

const { data, status, refresh } = useFetch<Leaderboard>('/api/leaderboard', { lazy: true })

const failed = computed(() => status.value === 'error')
const loading = computed(() => status.value === 'pending' || status.value === 'idle')
const rows = computed(() =>
  (data.value?.rows ?? []).map((r, i) => ({
    ...r,
    pos: i + 1,
    rank: rules.value.ranks[rules.value.rankIndex(r.xp)]!,
    file: r.name.startsWith('@') ? `/dossier/${r.name.slice(1)}` : null,
  })),
)
const podium = computed(() => rows.value.slice(0, 3))
const rest = computed(() => rows.value.slice(3))
const updated = computed(() =>
  data.value ? new Date(data.value.updatedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : null,
)
</script>

<template>
  <section aria-labelledby="leaderboard-title" class="relative pb-20 pt-[calc(var(--nav-h)+3.5rem)] md:pb-28 md:pt-[calc(var(--nav-h)+5rem)]">
    <div class="hc-container">
      <SectionHeading id="leaderboard-title" eyebrow="Leaderboard" title="Top of" accent="the Cabal.">
        The 25 members with the most XP, live from the bot. XP comes from check-ins, missions, streaks, staking and the
        Spin. Check your own standing any time with <code class="font-mono text-lime">/dossier</code> in the bot.
      </SectionHeading>

      <HcPanel v-reveal :spotlight="false">
        <div class="flex items-center justify-between gap-4 border-b border-line-soft px-5 py-3 md:px-8">
          <StatusOnline :label="failed ? 'FEED OFFLINE' : 'LIVE · BOT'" :offline="failed" />
          <div class="flex items-center gap-4">
            <span v-if="updated" class="hidden font-mono text-[0.68rem] uppercase tracking-[0.18em] text-muted sm:inline">Updated {{ updated }}</span>
            <button
              type="button"
              class="font-head text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-muted transition-colors hover:text-lime disabled:opacity-40"
              :disabled="loading"
              @click="refresh()"
            >
              Refresh
            </button>
          </div>
        </div>

        <div class="p-4 md:p-8">
          <div v-if="failed" class="grid place-items-center gap-5 py-16 text-center">
            <p class="font-head text-2xl font-bold uppercase italic text-ink">Feed offline.</p>
            <p class="max-w-md text-sm text-muted">The leaderboard couldn't be reached right now. Try again in a minute, or check your rank in the bot.</p>
            <div class="flex flex-col gap-3 sm:flex-row">
              <HcButton label="Try again" variant="ghost" :arrow="false" @click="refresh()" />
              <HcButton :href="LINKS.telegram" label="Open the bot" />
            </div>
          </div>

          <ol v-else-if="loading && !data" class="space-y-2" aria-label="Loading leaderboard">
            <li v-for="n in 8" :key="n" class="hc-sub h-14 animate-pulse" />
          </ol>

          <div v-else-if="!rows.length" class="grid place-items-center gap-4 py-16 text-center">
            <p class="font-head text-2xl font-bold uppercase italic text-ink">No one on the board yet.</p>
            <p class="text-sm text-muted">Be the first. Check in daily and run missions in the bot.</p>
            <HcButton :href="LINKS.telegram" label="Open the bot" />
          </div>

          <template v-else>
            <ol class="grid gap-3 md:grid-cols-3 md:gap-4">
              <li
                v-for="r in podium"
                :key="r.pos"
                class="podium hc-sub relative flex flex-col items-center px-4 pb-5 pt-6 text-center"
                :class="{ 'podium--first md:order-2': r.pos === 1, 'md:order-1': r.pos === 2, 'md:order-3': r.pos === 3 }"
              >
                <span class="absolute left-3 top-3 grid size-7 place-items-center font-mono text-xs" :class="r.pos === 1 ? 'bg-lime text-bg' : 'border border-line text-lime'">
                  {{ r.pos }}
                </span>
                <MaskIcon :src="r.pos === 1 ? '/assets/icons/crown.svg' : r.rank.icon" class="size-12 text-lime drop-shadow-[0_0_12px_rgba(183,255,0,0.5)]" />
                <NuxtLink v-if="r.file" :to="r.file" class="mt-4 w-full truncate font-head text-lg font-bold text-ink transition-colors hover:text-lime">{{ r.name }}</NuxtLink>
                <p v-else class="mt-4 w-full truncate font-head text-lg font-bold text-ink">{{ r.name }}</p>
                <p class="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted">{{ r.rank.name }}</p>
                <p class="mt-4 font-mono text-2xl text-lime">{{ formatInt(r.xp) }} <span class="text-xs text-lime-dim">XP</span></p>
                <p class="mt-1 font-mono text-xs text-muted">{{ formatInt(r.reputation) }} rep</p>
              </li>
            </ol>

            <div v-if="rest.length" class="mt-6">
              <div class="hidden grid-cols-[3rem_1fr_8rem_7rem_6rem] gap-4 px-4 pb-2 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-muted md:grid">
                <span>#</span><span>Member</span><span>Rank</span><span class="text-right">XP</span><span class="text-right">Rep</span>
              </div>
              <ol class="space-y-2">
                <li
                  v-for="r in rest"
                  :key="r.pos"
                  class="row hc-sub grid grid-cols-[2.25rem_1fr_auto] items-center gap-3 px-3 py-3 md:grid-cols-[3rem_1fr_8rem_7rem_6rem] md:gap-4 md:px-4"
                  :style="{ '--i': r.pos - 4 }"
                >
                  <span class="font-mono text-sm text-muted">{{ r.pos }}</span>
                  <span class="flex min-w-0 items-center gap-2.5">
                    <MaskIcon :src="r.rank.icon" class="size-5 shrink-0 text-lime" />
                    <NuxtLink v-if="r.file" :to="r.file" class="truncate font-head text-sm font-semibold text-ink transition-colors hover:text-lime">{{ r.name }}</NuxtLink>
                    <span v-else class="truncate font-head text-sm font-semibold text-ink">{{ r.name }}</span>
                  </span>
                  <span class="hidden font-mono text-xs uppercase tracking-wider text-muted md:block">{{ r.rank.name }}</span>
                  <span class="text-right font-mono text-sm text-ink">{{ formatInt(r.xp) }} <span class="text-[0.65rem] text-muted md:hidden">XP</span></span>
                  <span class="hidden text-right font-mono text-sm text-muted md:block">{{ formatInt(r.reputation) }}</span>
                </li>
              </ol>
            </div>
          </template>
        </div>
      </HcPanel>

      <HcPanel v-reveal class="mt-12 md:mt-16">
        <div class="flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between md:p-8">
          <div>
            <p class="font-head text-2xl font-bold uppercase italic leading-tight text-ink md:text-3xl">
              Want your name <span class="text-lime">up here?</span>
            </p>
            <p class="mt-2 text-sm text-muted">Check in every day, run missions, keep your streak and spin. Holders earn double on check-ins.</p>
          </div>
          <HcButton :href="LINKS.telegram" label="Start earning XP" size="lg" />
        </div>
      </HcPanel>
    </div>
  </section>
</template>

<style scoped>
.podium--first {
  border-color: var(--lime);
  background: linear-gradient(180deg, rgba(183, 255, 0, 0.1), transparent 70%);
}
@media (min-width: 768px) {
  .podium--first { transform: translateY(-0.75rem); }
}
.row { animation: row-in 0.5s var(--ease) both; animation-delay: calc(var(--i) * 30ms); }
@keyframes row-in { from { opacity: 0; transform: translateY(8px); } }
@media (prefers-reduced-motion: reduce) {
  .row { animation: none; }
}
</style>
