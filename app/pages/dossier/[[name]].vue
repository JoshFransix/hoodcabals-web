<script setup lang="ts">
import { DEFAULT_RANK_LOOK, RANK_LOOK } from '~/data/ranks'

const rules = useCabalRules()

const route = useRoute()
const name = computed(() => {
  const p = route.params.name
  return (Array.isArray(p) ? p[0] : p)?.trim().replace(/^@/, '') || ''
})

const query = ref(name.value ? `@${name.value}` : '')
watch(name, (n) => (query.value = n ? `@${n}` : ''))

function search() {
  const clean = query.value.trim().replace(/^@/, '')
  if (clean && clean.toLowerCase() !== name.value.toLowerCase()) navigateTo(`/dossier/${encodeURIComponent(clean)}`)
}

const url = computed(() => (name.value ? `/api/dossier/${encodeURIComponent(name.value)}` : ''))
const { data, error, status, refresh } = useFetch<PublicDossier>(url, { lazy: true, immediate: !!name.value, watch: [url] })

const loading = computed(() => !!name.value && (status.value === 'pending' || status.value === 'idle') && !data.value)
const problem = computed(() => {
  if (!name.value || !error.value) return null
  const code = error.value.statusCode
  if (code === 404) return { title: 'No file found.', text: `Nobody called @${name.value} has a dossier yet. Check the spelling, or open the bot to start yours.` }
  if (code === 400) return { title: 'Check the name.', text: 'Enter a Telegram username, like @CabalsDev.' }
  return { title: 'Feed offline.', text: "Dossiers couldn't be reached right now. Try again in a minute." }
})

const d = computed(() => (name.value && !error.value ? data.value : null))
const rankIcon = computed(() => (RANK_LOOK[d.value?.rank.id ?? ''] ?? DEFAULT_RANK_LOOK).icon)
const tier = computed(() => rules.value.tiers.find((t) => t.id === d.value?.tier) ?? null)
const handle = computed(() => (d.value?.username ? `@${d.value.username}` : `@${name.value}`))

const stats = computed(() => {
  const v = d.value
  if (!v) return []
  return [
    { label: 'XP', value: formatInt(v.xp), icon: '/assets/icons/rank.svg' },
    { label: 'Reputation', value: formatInt(v.reputation), icon: '/assets/icons/reputation.svg' },
    { label: 'Hold streak', value: `${v.streakDays}d`, icon: '/assets/icons/hood-mark.svg' },
    { label: 'Check-in streak', value: `${v.checkinStreak}d`, icon: '/brand/icon-missions.svg' },
    { label: 'NFTs held', value: formatInt(v.nftCount), icon: '/assets/icons/hci.svg' },
    { label: 'Alpha approved', value: formatInt(v.alphaApproved), icon: '/brand/icon-intel.svg' },
    { label: 'Reports verified', value: formatInt(v.reportsVerified), icon: '/assets/icons/shield.svg' },
    { label: 'Reliability', value: v.reliability != null ? `${v.reliability}%` : 'No reviews', icon: '/assets/icons/target.svg' },
  ]
})

useSeoMeta({
  title: () => (name.value ? `@${name.value} · Dossier · HOOD CABALS` : 'Dossier · HOOD CABALS'),
  description: () => (d.value ? `${handle.value}: ${d.value.rank.name}, ${formatInt(d.value.xp)} XP in the Hood Cabals network.` : 'Look up any member of the Hood Cabals network.'),
})
</script>

<template>
  <section aria-labelledby="dossier-title" class="relative pb-20 pt-[calc(var(--nav-h)+3.5rem)] md:pb-28 md:pt-[calc(var(--nav-h)+5rem)]">
    <div class="hc-container">
      <SectionHeading id="dossier-title" eyebrow="The Dossier" title="Pull a" accent="file.">
        Every member has a Cabal Dossier: rank, XP, reputation, streaks and NFT tier, live from the bot. Search any
        Telegram username, or open yours with <code class="font-mono text-lime">/dossier</code> in the bot.
      </SectionHeading>

      <form v-reveal class="hc-sub flex flex-col gap-3 p-3 sm:flex-row sm:items-center" role="search" @submit.prevent="search">
        <label for="dossier-search" class="sr-only">Telegram username</label>
        <div class="flex min-w-0 flex-1 items-center gap-3 px-2">
          <span class="font-mono text-sm text-muted" aria-hidden="true">&gt;</span>
          <input
            id="dossier-search"
            v-model="query"
            type="search"
            inputmode="text"
            autocomplete="off"
            autocapitalize="off"
            spellcheck="false"
            placeholder="@username"
            maxlength="33"
            class="min-w-0 flex-1 bg-transparent py-2 font-mono text-base text-ink placeholder:text-muted/60 focus:outline-none"
          />
        </div>
        <HcButton label="Pull file" type="submit" />
      </form>

      <div class="mt-8 md:mt-10">
        <HcPanel v-if="!name" v-reveal :spotlight="false" class="grid place-items-center gap-4 p-10 text-center md:p-16">
          <img src="/brand/icon-dossier.svg" alt="" width="48" height="48" class="size-12 opacity-70" />
          <p class="font-head text-xl font-bold uppercase italic text-ink">Enter a username to pull their file.</p>
          <p class="text-sm text-muted">Not sure who to look up? <NuxtLink to="/leaderboard" class="text-lime hover:underline">Start with the leaderboard.</NuxtLink></p>
        </HcPanel>

        <HcPanel v-else-if="problem" :spotlight="false" class="grid place-items-center gap-5 p-10 text-center md:p-16">
          <p class="font-head text-2xl font-bold uppercase italic text-ink">{{ problem.title }}</p>
          <p class="max-w-md text-sm text-muted">{{ problem.text }}</p>
          <div class="flex flex-col gap-3 sm:flex-row">
            <HcButton v-if="problem.title === 'Feed offline.'" label="Try again" variant="ghost" :arrow="false" @click="refresh()" />
            <HcButton :href="LINKS.telegram" label="Open the bot" />
          </div>
        </HcPanel>

        <div v-else-if="loading" class="grid gap-4 lg:grid-cols-[20rem_1fr]" aria-label="Loading dossier">
          <div class="hc-sub h-80 animate-pulse" />
          <div class="grid gap-4">
            <div class="hc-sub h-32 animate-pulse" />
            <div class="hc-sub h-44 animate-pulse" />
          </div>
        </div>

        <article v-else-if="d" class="grid gap-4 md:gap-5 lg:grid-cols-[20rem_1fr]">
          <HcPanel class="flex flex-col items-center p-6 text-center">
            <div class="grid size-24 place-items-center border border-line bg-bg">
              <img src="/brand/logo-mark.svg" alt="" width="72" height="72" class="size-16" />
            </div>
            <h3 class="mt-4 max-w-full truncate font-head text-2xl font-bold text-ink">{{ handle }}</h3>
            <p v-if="d.title" class="mt-1 font-mono text-xs text-lime">〈 {{ d.title }} 〉</p>
            <span class="mt-3 bg-lime/15 px-2.5 py-0.5 font-head text-[0.7rem] font-bold uppercase tracking-wider text-lime">{{ d.rank.name }}</span>

            <div v-if="d.badges.length || d.boost || d.alphaTickets" class="mt-4 flex flex-wrap justify-center gap-1.5 font-mono text-[0.6rem] uppercase tracking-wider">
              <span v-for="b in d.badges" :key="b" class="border border-line px-2 py-0.5 text-lime">{{ b }}</span>
              <span v-if="d.boost" class="border border-lime bg-lime/10 px-2 py-0.5 text-lime">2× XP active</span>
              <span v-if="d.alphaTickets" class="border border-line-soft px-2 py-0.5 text-muted">{{ d.alphaTickets }} alpha ticket{{ d.alphaTickets > 1 ? 's' : '' }}</span>
            </div>

            <div class="mt-6 flex w-full items-center gap-3 border-t border-line-soft pt-4 text-left">
              <template v-if="tier">
                <img :src="tier.badge" alt="" width="44" height="44" class="size-11" />
                <div>
                  <p class="font-mono text-[0.6rem] uppercase tracking-widest text-muted">NFT tier</p>
                  <p class="font-head text-base font-bold text-lime">{{ tier.name }}</p>
                </div>
              </template>
              <template v-else>
                <img src="/assets/icons/hood-mark.svg" alt="" width="44" height="44" class="size-11 opacity-40 invert" />
                <div class="min-w-0">
                  <p class="font-mono text-[0.6rem] uppercase tracking-widest text-muted">NFT tier</p>
                  <p class="font-head text-sm font-bold text-ink">Not holding</p>
                  <a :href="LINKS.opensea" target="_blank" rel="noopener" class="text-xs text-lime hover:underline">Get a Hood Cabal</a>
                </div>
              </template>
            </div>
          </HcPanel>

          <div class="flex flex-col gap-4 md:gap-5">
            <HcPanel class="p-5 md:p-6">
              <div class="flex items-center gap-4">
                <img :src="rankIcon" alt="" width="56" height="56" class="size-14 shrink-0" />
                <div class="min-w-0 flex-1">
                  <div class="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
                    <div>
                      <p class="hc-label !text-[0.6rem] text-muted">Rank</p>
                      <p class="font-head text-2xl font-bold text-lime">{{ d.rank.name }}</p>
                    </div>
                    <p class="font-mono text-lg text-ink"><CountUp :value="d.xp" /> <span class="text-xs text-muted">XP</span></p>
                  </div>
                  <ProgressBar class="mt-3" :value="d.progress" label="XP to next rank" />
                  <p class="mt-2 font-mono text-[0.7rem] text-muted">
                    <template v-if="d.next">{{ formatInt(d.next.remaining) }} XP to {{ d.next.name }}</template>
                    <template v-else>Top rank reached</template>
                  </p>
                </div>
              </div>
            </HcPanel>

            <ul class="grid grid-cols-2 gap-3 md:grid-cols-4">
              <li v-for="s in stats" :key="s.label" class="hc-sub p-4">
                <p class="flex items-center gap-1.5 text-[0.65rem] leading-tight text-muted">
                  <MaskIcon :src="s.icon" class="text-lime" />{{ s.label }}
                </p>
                <p class="mt-2 font-mono text-lg text-ink">{{ s.value }}</p>
              </li>
            </ul>

            <p class="text-[0.75rem] leading-relaxed text-muted">
              Live from the bot, refreshed every minute. Reputation comes from approved alpha and verified reports;
              reliability is the share of submissions the team approved.
            </p>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
