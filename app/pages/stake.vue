<script setup lang="ts">
const s = useStaking()
const { wallets, single } = useWallets()
const { me } = useAccount()

const choosing = ref(false)
const noWallet = ref(false)
const pickOwned = ref(new Set<string>())
const pickStaked = ref(new Set<string>())
const now = ref(Date.now())

let clock: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  s.loadInfo().catch(() => (s.error.value = "Couldn't read the staking contract. Try again in a minute."))
  clock = setInterval(() => (now.value = Date.now()), 30_000)
})
onBeforeUnmount(() => clearInterval(clock))
watch(s.target, (t) => t && s.loadInfo().catch(() => {}))

function connect() {
  noWallet.value = false
  if (wallets.value.length > 1) return (choosing.value = true)
  const provider = single()
  if (!provider) return (noWallet.value = true)
  s.connect(provider)
}
function pick(provider: Eip1193Provider) {
  choosing.value = false
  s.connect(provider)
}

function toggle(set: Ref<Set<string>>, id: string) {
  const next = new Set(set.value)
  if (next.has(id)) next.delete(id)
  else if (next.size < s.maxBatch) next.add(id)
  set.value = next
}
const toggleOwned = (id: string) => toggle(pickOwned, id)
const toggleStaked = (id: string) => toggle(pickStaked, id)

const unlocked = (n: StakedNft) => n.unlockAt <= now.value
function untilText(ms: number) {
  const left = ms - now.value
  if (left <= 0) return 'Unlocked'
  const h = Math.ceil(left / 3_600_000)
  return h >= 48 ? `${Math.ceil(h / 24)}d left` : h > 1 ? `${h}h left` : `${Math.max(1, Math.ceil(left / 60_000))}m left`
}

const lockDays = computed(() => (s.info.value ? Math.round(s.info.value.lockPeriod / 86_400) : 7))
const lockText = computed(() => {
  const secs = s.info.value?.lockPeriod ?? 7 * 86_400
  const [n, unit] = secs >= 86_400 ? [lockDays.value, "day"] : [Math.max(1, Math.round(secs / 60)), "minute"]
  return `${n} ${unit}${n === 1 ? "" : "s"}`
})
const room = computed(() => (s.info.value ? Math.max(0, s.info.value.cap - s.info.value.totalStaked) : 0))
const busy = computed(() => s.step.value !== 'idle')
const busyText = computed(
  () => ({ switching: 'Switch network in your wallet', approving: 'Approve in your wallet', staking: 'Confirm the stake in your wallet', unstaking: 'Confirm in your wallet', confirming: 'Waiting for the chain' })[s.step.value as 'switching'],
)

async function stakeSelected() {
  if (!s.approved.value && !(await s.approve())) return
  if (await s.stake([...pickOwned.value])) pickOwned.value = new Set()
}
async function unstakeSelected() {
  if (await s.unstake([...pickStaked.value])) pickStaked.value = new Set()
}

const perks = computed(() => [
  { label: 'Lock', value: lockText.value, sub: 'per NFT, from when you stake it' },
  { label: 'Daily XP', value: `+${s.dailyXp.value}`, sub: 'per staked NFT, every day' },
  { label: 'XP pools', value: `${s.poolWeight.value}×`, sub: 'weight for each staked NFT' },
  { label: 'Your tier', value: 'Kept', sub: 'staked NFTs still count' },
])

useSeoMeta({
  title: 'Stake · HOOD CABALS',
  description: 'Lock your Hood Cabals for daily XP, or join reward pools that pay out every day. Your tier and rooms stay.',
})
</script>

<template>
  <section aria-labelledby="stake-title" class="relative pb-20 pt-[calc(var(--nav-h)+3.5rem)] md:pb-28 md:pt-[calc(var(--nav-h)+5rem)]">
    <div class="hc-container">
      <SectionHeading id="stake-title" eyebrow="Hard staking" title="Lock it" accent="in.">
        Lock your Hood Cabals in the staking vault for daily XP and double weight in XP pools. Your tier, rooms and
        holder perks stay. Only the wallet that staked an NFT can ever take it back, once its lock is up.
      </SectionHeading>

      <ul v-reveal class="grid grid-cols-2 gap-3 md:grid-cols-4">
        <li v-for="p in perks" :key="p.label" class="hc-sub p-4">
          <p class="text-[0.65rem] uppercase tracking-wider text-muted">{{ p.label }}</p>
          <p class="mt-1.5 font-head text-2xl font-bold text-lime">{{ p.value }}</p>
          <p class="mt-1 text-[0.7rem] leading-snug text-muted">{{ p.sub }}</p>
        </li>
      </ul>

      <HcPanel v-if="!s.target.value" :spotlight="false" class="mt-8 grid place-items-center gap-4 p-10 text-center md:p-16">
        <img src="/brand/icon-stake.svg" alt="" width="48" height="48" class="size-12 opacity-70" />
        <p class="font-head text-2xl font-bold uppercase italic text-ink">The vault opens soon.</p>
        <p class="max-w-md text-sm text-muted">The staking contract is being tested. Follow the bot for the launch.</p>
        <HcButton :href="LINKS.telegram" label="Open the bot" />
      </HcPanel>

      <template v-else>
        <HcPanel :spotlight="false" class="mt-6 p-5 md:p-6">
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <span
                  class="px-2 py-0.5 font-mono text-[0.65rem] uppercase tracking-widest"
                  :class="s.info.value?.open ? 'bg-lime/15 text-lime' : 'border border-line-soft text-muted'"
                >{{ s.info.value ? (s.info.value.open ? 'Open' : 'Closed') : 'Loading' }}</span>
                <span v-if="s.target.value.chain.testnet" class="border border-line-soft px-2 py-0.5 font-mono text-[0.65rem] uppercase tracking-widest text-muted">Testnet</span>
              </div>
              <template v-if="s.info.value">
                <ProgressBar class="mt-3 max-w-md" :value="s.info.value.cap ? s.info.value.totalStaked / s.info.value.cap : 0" label="Vault filled" />
                <p class="mt-1.5 font-mono text-[0.7rem] text-muted">
                  {{ formatInt(s.info.value.totalStaked) }} of {{ formatInt(s.info.value.cap) }} staked · {{ formatInt(room) }} spots left
                </p>
              </template>
            </div>

            <div class="flex flex-col items-end gap-2">
              <template v-if="!s.account.value">
                <HcButton v-if="!choosing" label="Connect wallet" @click="connect" />
              </template>
              <template v-else>
                <p class="font-mono text-sm text-ink">{{ s.account.value.slice(0, 6) }}...{{ s.account.value.slice(-4) }}</p>
                <HcButton v-if="s.wrongChain.value" :label="`Switch to ${s.target.value.chain.name}`" :arrow="false" :disabled="busy" @click="s.switchChain()" />
              </template>
            </div>
          </div>

          <WalletPicker v-if="choosing" class="mt-4" :wallets="wallets" @pick="pick" />
          <NoWallet v-if="noWallet" class="mt-4" />

          <p v-if="s.linkedMismatch.value" class="mt-4 border border-line-soft p-3 text-sm text-muted">
            This isn't the wallet linked to your account ({{ me?.wallet }}). NFTs staked from here won't count for your tier or XP.
            Switch wallets, or <NuxtLink to="/me" class="text-lime hover:underline">link this one</NuxtLink> first.
          </p>
          <p v-else-if="s.account.value && !me" class="mt-4 text-sm text-muted">
            <NuxtLink to="/me" class="text-lime hover:underline">Sign in</NuxtLink> and link this wallet so your staked NFTs earn XP.
          </p>

          <p v-if="busy" class="mt-4 font-mono text-xs uppercase tracking-widest text-lime" aria-live="polite">{{ busyText }}...</p>
          <p v-if="s.error.value" class="mt-4 text-sm text-down" role="alert">{{ s.error.value }}</p>
          <p v-if="s.explorerTx.value && !busy && !s.error.value" class="mt-4 text-sm text-lime">
            Done. <a :href="s.explorerTx.value" target="_blank" rel="noopener" class="underline">View the transaction</a>
          </p>
        </HcPanel>

        <div v-if="s.account.value && !s.wrongChain.value" class="mt-5 grid gap-5 lg:grid-cols-2">
          <HcPanel :spotlight="false" class="flex flex-col p-5 md:p-6">
            <div class="flex items-center justify-between gap-3">
              <div>
                <p class="hc-label !text-[0.6rem] text-muted">In your wallet</p>
                <p class="font-head text-xl font-bold text-ink">{{ s.owned.value.length }} ready to stake</p>
              </div>
              <HcButton
                :label="!s.approved.value ? `Approve and stake ${pickOwned.size || ''}`.trim() : `Stake ${pickOwned.size || ''}`.trim()"
                :disabled="busy || !pickOwned.size || !s.info.value?.open || pickOwned.size > room"
                @click="stakeSelected"
              />
            </div>
            <p v-if="!s.approved.value" class="mt-2 text-[0.7rem] text-muted">First time: one approval lets the vault move your Hood Cabals when you stake, then the stake itself.</p>
            <p v-if="s.info.value && !s.info.value.open" class="mt-2 text-[0.7rem] text-muted">New stakes are paused. Unstaking always works.</p>

            <div v-if="s.loadingNfts.value && !s.owned.value.length" class="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
              <div v-for="i in 4" :key="i" class="hc-sub aspect-square animate-pulse" />
            </div>
            <div v-else-if="s.owned.value.length" class="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
              <NftTile v-for="n in s.owned.value" :key="n.id" :nft="n" :selected="pickOwned.has(n.id)" @toggle="toggleOwned(n.id)" />
            </div>
            <p v-else class="mt-6 text-sm text-muted">
              No Hood Cabals in this wallet. <a :href="LINKS.opensea" target="_blank" rel="noopener" class="text-lime hover:underline">Get one on OpenSea.</a>
            </p>
          </HcPanel>

          <HcPanel :spotlight="false" class="flex flex-col p-5 md:p-6">
            <div class="flex items-center justify-between gap-3">
              <div>
                <p class="hc-label !text-[0.6rem] text-muted">In the vault</p>
                <p class="font-head text-xl font-bold text-ink">{{ s.staked.value.length }} staked</p>
              </div>
              <HcButton :label="`Unstake ${pickStaked.size || ''}`.trim()" variant="ghost" :arrow="false" :disabled="busy || !pickStaked.size" @click="unstakeSelected" />
            </div>
            <p v-if="s.staked.value.length" class="mt-2 text-[0.7rem] text-muted">
              Earning +{{ formatInt(s.staked.value.length * s.dailyXp.value) }} XP a day. Pick unlocked NFTs to take them back.
            </p>

            <div v-if="s.staked.value.length" class="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
              <NftTile
                v-for="n in s.staked.value"
                :key="n.id"
                :nft="n"
                :selected="pickStaked.has(n.id)"
                :disabled="!unlocked(n)"
                :note="untilText(n.unlockAt)"
                @toggle="toggleStaked(n.id)"
              />
            </div>
            <p v-else class="mt-6 text-sm text-muted">Nothing staked yet. Pick NFTs on the left to lock them in.</p>
          </HcPanel>
        </div>
      </template>

      <PoolsSection />
    </div>
  </section>
</template>
