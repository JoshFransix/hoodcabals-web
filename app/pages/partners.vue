<script setup lang="ts">
const { me, ready, signIn } = useAccount()
const { data: cfg } = useFetch<CabalConfig>('/api/config', { key: 'cabal-config' })
const { data: mine, execute: loadMine } = useFetch<{ applications: MyApplication[] }>('/api/me/applications', {
  key: 'my-applications',
  server: false,
  immediate: false,
})
watch(me, (m) => m && loadMine(), { immediate: true })

const rules = computed(() => ({
  feeBps: cfg.value?.pools?.partnerFeeBps ?? 500,
  feeCap: cfg.value?.pools?.partnerFeeCapUsdc ?? 50,
  minUsdc: cfg.value?.pools?.applyMinUsdc ?? 50,
  maxDays: cfg.value?.pools?.applyMaxDays ?? 90,
}))
const feeFor = (total: number) => Math.min((total * rules.value.feeBps) / 10_000, rules.value.feeCap)

const form = reactive<PoolApplicationInput>({
  collectionName: '',
  collectionContract: '',
  totalUsdc: 500,
  durationDays: 30,
  link: '',
  contact: '',
  notes: '',
})
const fee = computed(() => (Number(form.totalUsdc) > 0 ? feeFor(Number(form.totalUsdc)) : 0))
const perDay = computed(() => (form.durationDays > 0 ? Number(form.totalUsdc) / form.durationDays : 0))

const sending = ref(false)
const formError = ref('')
const signInError = ref('')
const sent = ref(false)

const applications = computed(() => mine.value?.applications ?? [])
const waiting = computed(() => applications.value.some((a) => a.status === 'pending'))

async function onTelegram(login: Record<string, string | number>) {
  signInError.value = ''
  try {
    await signIn(login)
  } catch (err) {
    signInError.value = errorText(err, 'Sign-in failed. Try again.')
  }
}

async function submit() {
  formError.value = ''
  sending.value = true
  try {
    await $fetch('/api/me/applications', { method: 'POST', body: { ...form, totalUsdc: Number(form.totalUsdc), durationDays: Number(form.durationDays) } })
    sent.value = true
    Object.assign(form, { collectionName: '', collectionContract: '', link: '', contact: '', notes: '' })
    await loadMine()
  } catch (err) {
    formError.value = errorText(err, 'That didn\'t go through. Try again.')
  } finally {
    sending.value = false
  }
}

const withdrawing = ref<number | null>(null)
async function withdraw(id: number) {
  withdrawing.value = id
  try {
    await $fetch(`/api/me/applications/${id}/withdraw`, { method: 'POST' })
    await loadMine()
  } catch (err) {
    formError.value = errorText(err, 'Couldn\'t withdraw it. Try again.')
  } finally {
    withdrawing.value = null
  }
}

const copied = ref<string | null>(null)
async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    copied.value = text
    setTimeout(() => (copied.value = null), 1800)
  } catch {}
}

const usdc = (base: string | number) =>
  (Number(base) / 1e6).toLocaleString('en-US', { maximumFractionDigits: 2 })
const usd = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 })
const sol = (lamports: string) => (Number(lamports) / 1e9).toLocaleString('en-US', { maximumFractionDigits: 4 })

function statusOf(a: MyApplication): { label: string; tone: 'lime' | 'muted' | 'down' } {
  if (a.status === 'pending') return { label: 'In review', tone: 'muted' }
  if (a.status === 'rejected') return { label: 'Not accepted', tone: 'down' }
  if (a.status === 'withdrawn') return { label: 'Withdrawn', tone: 'muted' }
  const p = a.pool?.status
  if (p === 'active') return { label: 'Live', tone: 'lime' }
  if (p === 'ended') return { label: 'Finished', tone: 'muted' }
  if (p === 'cancelled') return { label: 'Cancelled', tone: 'muted' }
  return { label: 'Approved: fund it', tone: 'lime' }
}

const steps = [
  { n: '01', title: 'Apply', body: 'Tell us the collection, the pool size and how long it runs.' },
  { n: '02', title: 'Review', body: 'The team checks the collection. You hear back in Telegram.' },
  { n: '03', title: 'Fund', body: 'Send the USDC and a little SOL to the pool\'s own Solana wallet.' },
  { n: '04', title: 'Payouts', body: 'Your holders join and get paid every day until it ends.' },
]

const field = 'w-full border border-line-soft bg-transparent px-3 py-2.5 font-mono text-sm text-ink placeholder:text-muted/60 focus:border-lime focus:outline-none'

useSeoMeta({
  title: 'Partner pools · HOOD CABALS',
  description: 'Run a USDC reward pool for your NFT holders through the Hood Cabals bot. Paid out daily on Solana.',
})
</script>

<template>
  <section aria-labelledby="partners-title" class="relative pb-20 pt-[calc(var(--nav-h)+3.5rem)] md:pb-28 md:pt-[calc(var(--nav-h)+5rem)]">
    <div class="hc-container">
      <SectionHeading id="partners-title" eyebrow="Partner pools" title="Reward your" accent="holders.">
        Fund a USDC pool for your collection and the bot pays your holders every day, split by how many they hold.
        No staking contract and nothing leaves their wallets.
      </SectionHeading>

      <ol v-reveal class="grid grid-cols-2 gap-3 md:grid-cols-4">
        <li v-for="s in steps" :key="s.n" class="hc-sub p-4">
          <p class="font-mono text-[0.65rem] text-lime">{{ s.n }}</p>
          <p class="mt-1.5 font-head text-xl font-bold uppercase italic text-ink">{{ s.title }}</p>
          <p class="mt-1 text-[0.75rem] leading-snug text-muted">{{ s.body }}</p>
        </li>
      </ol>

      <div class="mt-8 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <HcPanel :spotlight="false" class="p-5 md:p-7">
          <template v-if="!ready">
            <div class="h-72 animate-pulse bg-line-soft/30" aria-label="Loading" />
          </template>

          <div v-else-if="!me" class="grid place-items-center gap-5 py-8 text-center">
            <p class="font-head text-2xl font-bold uppercase italic text-ink">Sign in to apply.</p>
            <p class="max-w-sm text-sm text-muted">We reply in Telegram, so we need to know who you are. The site never sees your password or phone number.</p>
            <TelegramLogin @auth="onTelegram" />
            <p v-if="signInError" class="text-sm text-down" role="alert">{{ signInError }}</p>
          </div>

          <div v-else-if="waiting && !sent" class="grid place-items-center gap-3 py-10 text-center">
            <p class="font-head text-2xl font-bold uppercase italic text-ink">Application in review.</p>
            <p class="max-w-sm text-sm text-muted">One at a time. We'll message you in Telegram with the answer, and the status is below.</p>
          </div>

          <div v-else-if="sent" class="grid place-items-center gap-3 py-10 text-center" aria-live="polite">
            <p class="font-head text-2xl font-bold uppercase italic text-lime">Sent.</p>
            <p class="max-w-sm text-sm text-muted">
              The team has it. You'll get the answer from the bot in Telegram, so make sure you've started
              <a :href="LINKS.telegram" target="_blank" rel="noopener" class="text-lime hover:underline">the bot</a>.
            </p>
          </div>

          <form v-else class="grid gap-5" @submit.prevent="submit">
            <div class="grid gap-5 sm:grid-cols-2">
              <label class="grid gap-1.5">
                <span class="hc-label !text-[0.6rem] text-muted">Collection name</span>
                <input v-model="form.collectionName" :class="field" required minlength="2" maxlength="60" placeholder="Night Owls" />
              </label>
              <label class="grid gap-1.5">
                <span class="hc-label !text-[0.6rem] text-muted">Contract on Robinhood Chain</span>
                <input
                  v-model.trim="form.collectionContract"
                  :class="field"
                  required
                  pattern="0x[0-9a-fA-F]{40}"
                  title="A 0x address, 42 characters"
                  spellcheck="false"
                  autocomplete="off"
                  placeholder="0x..."
                />
              </label>
            </div>

            <div class="grid gap-5 sm:grid-cols-2">
              <label class="grid gap-1.5">
                <span class="hc-label !text-[0.6rem] text-muted">Pool size (USDC for holders)</span>
                <input v-model.number="form.totalUsdc" :class="field" type="number" required :min="rules.minUsdc" step="0.01" inputmode="decimal" />
              </label>
              <label class="grid gap-1.5">
                <span class="hc-label !text-[0.6rem] text-muted">Runs for (days)</span>
                <input v-model.number="form.durationDays" :class="field" type="number" required min="1" :max="rules.maxDays" step="1" inputmode="numeric" />
              </label>
            </div>

            <label class="grid gap-1.5">
              <span class="hc-label !text-[0.6rem] text-muted">Collection link</span>
              <input v-model.trim="form.link" :class="field" type="url" required maxlength="200" placeholder="https://opensea.io/collection/..." />
            </label>

            <div class="grid gap-5 sm:grid-cols-2">
              <label class="grid gap-1.5">
                <span class="hc-label !text-[0.6rem] text-muted">X or website <span class="normal-case tracking-normal">(optional)</span></span>
                <input v-model.trim="form.contact" :class="field" maxlength="80" placeholder="@project" />
              </label>
              <label class="grid gap-1.5">
                <span class="hc-label !text-[0.6rem] text-muted">Anything else <span class="normal-case tracking-normal">(optional)</span></span>
                <input v-model.trim="form.notes" :class="field" maxlength="500" placeholder="Holders, launch date, who to talk to" />
              </label>
            </div>

            <div class="hc-sub flex flex-wrap items-center justify-between gap-4 p-4">
              <div class="font-mono text-xs leading-relaxed text-muted">
                <p>
                  You send <span class="text-lg text-lime">{{ usd(Number(form.totalUsdc || 0) + fee) }} USDC</span>
                </p>
                <p>{{ usd(Number(form.totalUsdc || 0)) }} for holders + {{ usd(fee) }} fee · about {{ usd(perDay) }} a day</p>
              </div>
              <HcButton :label="sending ? 'Sending' : 'Apply'" type="submit" :disabled="sending" />
            </div>
            <p v-if="formError" class="text-sm text-down" role="alert">{{ formError }}</p>
          </form>
        </HcPanel>

        <aside class="grid content-start gap-3">
          <div class="hc-sub p-4">
            <p class="text-[0.65rem] uppercase tracking-wider text-muted">Fee</p>
            <p class="mt-1.5 font-head text-2xl font-bold text-lime">{{ rules.feeBps / 100 }}%</p>
            <p class="mt-1 text-[0.75rem] leading-snug text-muted">of the pool, never more than ${{ rules.feeCap }}. Paid on top, once, when the pool starts.</p>
          </div>
          <div class="hc-sub p-4">
            <p class="text-[0.65rem] uppercase tracking-wider text-muted">Payouts</p>
            <p class="mt-1.5 font-head text-2xl font-bold text-lime">USDC</p>
            <p class="mt-1 text-[0.75rem] leading-snug text-muted">on Solana, to each holder's bot wallet, every day.</p>
          </div>
          <div class="hc-sub p-4">
            <p class="text-[0.65rem] uppercase tracking-wider text-muted">Limits</p>
            <p class="mt-1.5 font-head text-2xl font-bold text-lime">${{ rules.minUsdc }}+</p>
            <p class="mt-1 text-[0.75rem] leading-snug text-muted">
              up to {{ rules.maxDays }} days. Collections on Robinhood Chain for now. Anything left at the end comes back to you.
            </p>
          </div>
        </aside>
      </div>

      <section v-if="me && applications.length" aria-labelledby="mine-title" class="mt-12">
        <h2 id="mine-title" class="hc-label text-lime">Your applications</h2>
        <ul class="mt-4 grid gap-3">
          <li v-for="a in applications" :key="a.id">
            <HcPanel :spotlight="false" class="p-5">
              <div class="flex flex-wrap items-start justify-between gap-3">
                <div class="min-w-0">
                  <p class="truncate font-head text-xl font-bold text-ink">{{ a.collection }}</p>
                  <p class="mt-1 font-mono text-[0.7rem] text-muted">
                    {{ usdc(a.total) }} USDC · {{ a.durationDays }} day{{ a.durationDays === 1 ? '' : 's' }} · fee {{ usdc(a.fee) }} USDC
                  </p>
                </div>
                <span
                  class="shrink-0 px-2 py-0.5 font-mono text-[0.65rem] uppercase tracking-widest"
                  :class="{
                    'bg-lime/15 text-lime': statusOf(a).tone === 'lime',
                    'border border-line-soft text-muted': statusOf(a).tone === 'muted',
                    'border border-down/40 text-down': statusOf(a).tone === 'down',
                  }"
                >{{ statusOf(a).label }}</span>
              </div>

              <div v-if="a.pool?.funding" class="mt-4 border-t border-line-soft pt-4">
                <p class="text-sm text-muted">Send both to the pool's wallet on Solana. We start the pool once it's all there.</p>
                <button
                  type="button"
                  class="mt-3 block max-w-full truncate border border-line-soft px-3 py-2 text-left font-mono text-xs text-ink transition-colors hover:border-lime"
                  :title="`Copy ${a.pool.funding.address}`"
                  @click="copy(a.pool.funding.address)"
                >{{ copied === a.pool.funding.address ? 'Copied' : a.pool.funding.address }}</button>
                <dl class="mt-3 grid gap-2 font-mono text-xs sm:grid-cols-2">
                  <div class="hc-sub p-3">
                    <dt class="text-muted">USDC</dt>
                    <dd class="mt-1 text-ink">
                      {{ usdc(a.pool.funding.usdc) }} of {{ usdc(a.pool.funding.usdcNeeded) }}
                      <span :class="BigInt(a.pool.funding.usdc) >= BigInt(a.pool.funding.usdcNeeded) ? 'text-lime' : 'text-muted'">
                        {{ BigInt(a.pool.funding.usdc) >= BigInt(a.pool.funding.usdcNeeded) ? 'received' : 'waiting' }}
                      </span>
                    </dd>
                  </div>
                  <div class="hc-sub p-3">
                    <dt class="text-muted">SOL for network fees</dt>
                    <dd class="mt-1 text-ink">
                      {{ sol(a.pool.funding.sol) }} of {{ sol(a.pool.funding.solNeeded) }}
                      <span :class="BigInt(a.pool.funding.sol) >= BigInt(a.pool.funding.solNeeded) ? 'text-lime' : 'text-muted'">
                        {{ BigInt(a.pool.funding.sol) >= BigInt(a.pool.funding.solNeeded) ? 'received' : 'waiting' }}
                      </span>
                    </dd>
                  </div>
                </dl>
                <button type="button" class="mt-3 font-mono text-[0.65rem] uppercase tracking-widest text-muted hover:text-lime" @click="loadMine()">
                  Check again
                </button>
              </div>

              <p v-else-if="a.pool?.status === 'active'" class="mt-3 text-sm text-muted">
                Paying out daily<template v-if="a.pool.endAt"> until {{ a.pool.endAt.slice(0, 10) }}</template>.
                <NuxtLink to="/stake" class="text-lime hover:underline">See it live</NuxtLink>
              </p>
              <p v-else-if="a.status === 'rejected' && a.reviewNote" class="mt-3 text-sm text-muted">Reason: {{ a.reviewNote }}</p>

              <button
                v-if="a.status === 'pending'"
                type="button"
                class="mt-3 font-mono text-[0.65rem] uppercase tracking-widest text-muted hover:text-down disabled:opacity-50"
                :disabled="withdrawing === a.id"
                @click="withdraw(a.id)"
              >Withdraw</button>
            </HcPanel>
          </li>
        </ul>
      </section>
    </div>
  </section>
</template>
