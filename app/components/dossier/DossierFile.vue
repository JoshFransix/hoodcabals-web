<script setup lang="ts">
import { DEFAULT_RANK_LOOK, RANK_LOOK } from '~/data/ranks'

const props = defineProps<{ d: PublicDossier | PrivateDossier; handle: string }>()

const rules = useCabalRules()
const own = computed(() => ('nftCount' in props.d ? props.d : null))
const rankIcon = computed(() => (RANK_LOOK[props.d.rank.id] ?? DEFAULT_RANK_LOOK).icon)
const tier = computed(() => rules.value.tiers.find((t) => t.id === props.d.tier) ?? null)

const stats = computed(() => {
  const v = props.d
  return [
    { label: 'XP', value: formatInt(v.xp), icon: '/assets/icons/rank.svg' },
    { label: 'Reputation', value: formatInt(v.reputation), icon: '/assets/icons/reputation.svg' },
    { label: 'Hold streak', value: `${v.streakDays}d`, icon: '/assets/icons/hood-mark.svg' },
    { label: 'Check-in streak', value: `${v.checkinStreak}d`, icon: '/brand/icon-missions.svg' },
    own.value
      ? { label: 'NFTs held', value: formatInt(own.value.nftCount), icon: '/assets/icons/hci.svg' }
      : { label: 'Badges', value: formatInt(v.badges.length), icon: '/assets/icons/hci.svg' },
    { label: 'Alpha approved', value: formatInt(v.alphaApproved), icon: '/brand/icon-intel.svg' },
    { label: 'Reports verified', value: formatInt(v.reportsVerified), icon: '/assets/icons/shield.svg' },
    { label: 'Reliability', value: v.reliability != null ? `${v.reliability}%` : 'No reviews', icon: '/assets/icons/target.svg' },
  ]
})
</script>

<template>
  <article class="grid gap-4 md:gap-5 lg:grid-cols-[20rem_1fr]">
    <HcPanel class="flex flex-col items-center p-6 text-center">
      <div class="grid size-24 place-items-center border border-line bg-bg">
        <img src="/brand/logo-mark.svg" alt="" width="72" height="72" class="size-16" />
      </div>
      <h3 class="mt-4 max-w-full truncate font-head text-2xl font-bold text-ink">{{ handle }}</h3>
      <p v-if="d.title" class="mt-1 font-mono text-xs text-lime">〈 {{ d.title }} 〉</p>
      <span class="mt-3 bg-lime/15 px-2.5 py-0.5 font-head text-[0.7rem] font-bold uppercase tracking-wider text-lime">{{ d.rank.name }}</span>

      <div v-if="d.badges.length || own?.boost || own?.alphaTickets" class="mt-4 flex flex-wrap justify-center gap-1.5 font-mono text-[0.6rem] uppercase tracking-wider">
        <span v-for="b in d.badges" :key="b" class="border border-line px-2 py-0.5 text-lime">{{ b }}</span>
        <span v-if="own?.boost" class="border border-lime bg-lime/10 px-2 py-0.5 text-lime">2× XP active</span>
        <span v-if="own?.alphaTickets" class="border border-line-soft px-2 py-0.5 text-muted">{{ own.alphaTickets }} alpha ticket{{ own.alphaTickets > 1 ? 's' : '' }}</span>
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
      <slot name="card" />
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

      <slot />
    </div>
  </article>
</template>
