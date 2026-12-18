<script setup lang="ts">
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
const { me } = useAccount()
const mine = computed(() => !!me.value?.username && me.value.username.toLowerCase() === name.value.toLowerCase())
const handle = computed(() => (d.value?.username ? `@${d.value.username}` : `@${name.value}`))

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
        Telegram username, or <NuxtLink to="/me" class="text-lime hover:underline">sign in</NuxtLink> to open yours.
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

        <DossierFile v-else-if="d" :d="d" :handle="handle">
          <p class="text-[0.75rem] leading-relaxed text-muted">
            Live from the bot, refreshed every minute. Reputation comes from approved alpha and verified reports;
            reliability is the share of submissions the team approved.
          </p>
          <p v-if="mine" class="hc-sub flex flex-wrap items-center justify-between gap-3 p-4 text-sm text-muted">
            This is your file. Holdings and tickets only show to you.
            <NuxtLink to="/me" class="font-mono text-xs uppercase tracking-widest text-lime hover:underline">Open your file</NuxtLink>
          </p>
        </DossierFile>
      </div>
    </div>
  </section>
</template>
