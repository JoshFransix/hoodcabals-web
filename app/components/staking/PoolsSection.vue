<script setup lang="ts">
const { data } = useFetch<{ pools: PublicPool[] }>('/api/pools', { key: 'pools', default: () => ({ pools: [] }) })
const { me } = useAccount()
const { data: mine, execute: loadMine } = useFetch<MyPools>('/api/me/pools', { key: 'my-pools', server: false, immediate: false })
watch(me, (m) => m && loadMine(), { immediate: true })

const busy = ref<number | null>(null)
const errors = ref<Record<number, string>>({})

const pools = computed(() => data.value?.pools ?? [])
const standing = (id: number) => mine.value?.pools.find((p) => p.id === id)

function units(base: string, decimals: number): number {
  return Number(BigInt(base)) / 10 ** decimals
}
function amount(p: PublicPool, base: string): string {
  const n = units(base, p.decimals)
  return p.reward === 'usdc' ? `${n.toLocaleString('en-US', { maximumFractionDigits: 2 })} USDC` : `${formatInt(n)} XP`
}
function daysLeft(p: PublicPool): string {
  if (!p.endAt) return 'Starts soon'
  const d = Math.ceil((Date.parse(p.endAt) - Date.now()) / 86_400_000)
  return d <= 0 ? 'Last day' : `${d} day${d === 1 ? '' : 's'} left`
}
const left = (p: PublicPool) => (BigInt(p.total) - BigInt(p.distributed)).toString()
const leftRatio = (p: PublicPool) => {
  const total = BigInt(p.total)
  return total > 0n ? Number(total - BigInt(p.distributed)) / Number(total) : 0
}

async function act(p: PublicPool, action: 'join' | 'leave') {
  busy.value = p.id
  errors.value = { ...errors.value, [p.id]: '' }
  try {
    await $fetch(`/api/me/pools/${p.id}/${action}`, { method: 'POST' })
    await loadMine()
  } catch (err) {
    errors.value = { ...errors.value, [p.id]: errorText(err, 'That didn\'t go through. Try again.') }
  } finally {
    busy.value = null
  }
}
</script>

<template>
  <section aria-labelledby="pools-title" class="mt-16 md:mt-20">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="hc-label text-lime">Reward pools</p>
        <h2 id="pools-title" class="mt-2 font-head text-3xl font-bold uppercase italic text-ink md:text-4xl">Hold and get <span class="text-lime">paid.</span></h2>
      </div>
      <p class="max-w-md text-sm text-muted">
        No lock: your NFTs stay in your wallet. Join a pool and it pays out every day, split by how many each member holds.
        NFTs in the vault count double.
      </p>
    </div>

    <HcPanel v-if="!pools.length" :spotlight="false" class="mt-6 p-8 text-center text-sm text-muted">
      No pools running right now. New ones are announced in the bot.
    </HcPanel>

    <div v-else class="mt-6 grid gap-4 md:grid-cols-2">
      <HcPanel v-for="p in pools" :key="p.id" :spotlight="false" class="flex flex-col p-5 md:p-6">
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="truncate font-head text-xl font-bold text-ink">{{ p.collection }}</p>
            <div class="mt-2 flex flex-wrap gap-1.5 font-mono text-[0.6rem] uppercase tracking-wider">
              <span class="bg-lime/15 px-2 py-0.5 text-lime">{{ p.reward === 'usdc' ? 'USDC on Solana' : 'XP' }}</span>
              <span v-if="p.partner" class="border border-line px-2 py-0.5 text-muted">Partner</span>
              <span class="border border-line-soft px-2 py-0.5 text-muted">{{ daysLeft(p) }}</span>
            </div>
          </div>
          <p class="shrink-0 text-right font-mono text-lg text-lime">{{ amount(p, p.total) }}</p>
        </div>

        <ProgressBar class="mt-4" :value="leftRatio(p)" label="Pool rewards left" />
        <p class="mt-1.5 font-mono text-[0.7rem] text-muted">
          {{ amount(p, left(p)) }} left · {{ amount(p, p.perDay) }} a day · {{ p.stakers }} in
        </p>

        <div class="mt-auto pt-5">
          <template v-if="!me">
            <p class="text-sm text-muted"><NuxtLink to="/me" class="text-lime hover:underline">Sign in</NuxtLink> to join.</p>
          </template>
          <template v-else-if="mine">
            <div class="flex flex-wrap items-center justify-between gap-3 border-t border-line-soft pt-4">
              <div class="font-mono text-xs text-muted">
                <template v-if="standing(p.id)?.joined">
                  <span class="text-lime">You're in</span> · weight {{ standing(p.id)?.weight }} · earned {{ amount(p, standing(p.id)?.earned ?? '0') }}
                </template>
                <template v-else>Weight if you join: {{ standing(p.id)?.weight ?? 0 }}</template>
              </div>
              <HcButton
                v-if="standing(p.id)?.joined"
                label="Leave"
                variant="ghost"
                size="sm"
                :arrow="false"
                :disabled="busy === p.id"
                @click="act(p, 'leave')"
              />
              <HcButton v-else label="Join pool" size="sm" :disabled="busy === p.id" @click="act(p, 'join')" />
            </div>
            <p v-if="!mine.linked" class="mt-3 text-[0.75rem] text-muted">
              <NuxtLink to="/me" class="text-lime hover:underline">Link your wallet</NuxtLink> first: your weight is the {{ p.collection }} you hold.
            </p>
            <p v-else-if="p.reward === 'usdc' && !mine.hasBotWallet" class="mt-3 text-[0.75rem] text-muted">
              USDC is paid to your bot wallet on Solana. Create one with <code class="font-mono text-lime">/wallet</code> in
              <a :href="LINKS.telegram" target="_blank" rel="noopener" class="text-lime hover:underline">the bot</a> before joining.
            </p>
            <p v-if="errors[p.id]" class="mt-3 text-sm text-down" role="alert">{{ errors[p.id] }}</p>
          </template>
        </div>
      </HcPanel>
    </div>

    <p class="mt-5 text-sm text-muted">
      Run an NFT project? <NuxtLink to="/partners" class="text-lime hover:underline">Start a USDC pool for your holders.</NuxtLink>
    </p>
  </section>
</template>
