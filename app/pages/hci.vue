<script setup lang="ts">
const { data: hci, status: hciStatus } = useFetch<HciPublic>('/api/hci', { key: 'hci' })
const { me, ready, signIn } = useAccount()

const picked = ref<CallerPeriod | null>(null)
const period = computed<CallerPeriod>({
  get: () => picked.value ?? (['7d', '30d', 'all'] as const).find((p) => hci.value?.callers[p].length) ?? '7d',
  set: (p) => (picked.value = p),
})
const PERIOD_LABEL: Record<CallerPeriod, string> = { '7d': '7 days', '30d': '30 days', all: 'All time' }

const record = computed(() => hci.value?.record)
const hasRecord = computed(() => !!record.value?.total)
const hasCallers = computed(() => !!hci.value && Object.values(hci.value.callers).some((rows) => rows.length))
const hitRate = computed(() => (record.value?.total ? Math.round((record.value.hits / record.value.total) * 100) : 0))
const showAll = ref(false)
const alerts = computed(() => (showAll.value ? record.value?.alerts : record.value?.alerts.slice(0, 12)) ?? [])

const dexLink = (a: RecordAlert) => `https://dexscreener.com/${a.chain}/${a.address}`
const day = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
const tone = (x: number | null) => (x === null ? 'text-muted' : x >= 2 ? 'text-lime' : x >= 1 ? 'text-ink' : 'text-down')

const network = ref('solana')
const { data: trending, error: trendingError, execute: loadTrending } = useFetch<Trending>('/api/me/trending', {
  key: 'trending',
  query: { network },
  server: false,
  immediate: false,
})
watch(me, (m) => m && loadTrending(), { immediate: true })
const trendingLocked = computed(() => trendingError.value?.statusCode === 403)

const query = ref('')
const looking = ref(false)
const lookupError = ref('')
const result = ref<IntelResult | null>(null)

async function lookup() {
  lookupError.value = ''
  looking.value = true
  try {
    result.value = await $fetch<IntelResult>('/api/me/intel', { method: 'POST', body: { query: query.value } })
  } catch (err) {
    result.value = null
    lookupError.value = errorText(err, 'The lookup failed. Try again.')
  } finally {
    looking.value = false
  }
}

function lookupAddress(address: string) {
  query.value = address
  lookup()
  document.getElementById('intel-lookup')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const signInError = ref('')
async function onTelegram(login: Record<string, string | number>) {
  signInError.value = ''
  try {
    await signIn(login)
  } catch (err) {
    signInError.value = errorText(err, 'Sign-in failed. Try again.')
  }
}

const SIGNAL_TONE: Record<IntelSignal['label'], string> = {
  WATCH: 'bg-lime/15 text-lime',
  NEUTRAL: 'border border-line-soft text-ink',
  CAUTION: 'border border-down/50 text-down',
}
const RISK_TONE: Record<TokenIntel['risk']['level'], string> = { LOW: 'text-lime', MEDIUM: 'text-ink', HIGH: 'text-down', UNKNOWN: 'text-muted' }
const pct = (n: number | null) => (n === null ? '-' : `${n > 0 ? '+' : ''}${n.toFixed(1)}%`)
const coin = (n: number | null) => (n === null ? '-' : n === 0 ? '0' : n >= 100 ? n.toFixed(0) : n >= 1 ? n.toFixed(2) : n.toPrecision(3))
const age = (iso: string | null) => {
  if (!iso) return '-'
  const h = (Date.now() - Date.parse(iso)) / 3_600_000
  return h < 48 ? `${Math.max(1, Math.round(h))}h` : `${Math.round(h / 24)}d`
}

function tokenRows(t: TokenIntel): [string, string][] {
  const rows: [string, string][] = [
    ['Price', formatPrice(t.priceUsd)],
    ['Market cap', formatCompactUsd(t.marketCapUsd)],
    ['Liquidity', formatCompactUsd(t.liquidityUsd)],
    ['24h volume', formatCompactUsd(t.volume24hUsd)],
    ['1h / 24h', `${pct(t.change1hPct)} / ${pct(t.change24hPct)}`],
    ['Buys / sells 1h', t.buys1h === null ? '-' : `${t.buys1h} / ${t.sells1h ?? 0}`],
    ['Age', age(t.pairCreatedAt)],
    ['Holders', t.holders === null ? '-' : formatInt(t.holders)],
    ['Top 10 hold', t.top10Pct === null ? '-' : `${t.top10Pct.toFixed(0)}%`],
    ['LP locked', t.lpLockedPct === null ? '-' : `${t.lpLockedPct.toFixed(0)}%`],
  ]
  if (t.buyTaxPct !== null || t.sellTaxPct !== null) rows.push(['Tax buy / sell', `${t.buyTaxPct ?? 0}% / ${t.sellTaxPct ?? 0}%`])
  return rows
}

function collectionRows(c: CollectionIntel): [string, string][] {
  const unique = c.owners && c.supply ? ` · ${((c.owners / c.supply) * 100).toFixed(0)}% unique` : ''
  const pace = c.volumeDailyAvg7d > 0 ? ` (${(c.volume24h / c.volumeDailyAvg7d).toFixed(1)}x 7d avg)` : ''
  return [
    ['Floor', c.floor !== null ? `${coin(c.floor)} ${c.symbol}` : 'No listings'],
    ['24h volume', `${coin(c.volume24h)} ${c.symbol}${pace}`],
    ['24h sales', String(c.sales24h)],
    ['Holders', c.owners !== null ? `${formatInt(c.owners)}${unique}` : '-'],
    ['Supply', c.supply !== null ? formatInt(c.supply) : '-'],
    ['All-time volume', `${coin(c.totalVolume)} ${c.symbol}`],
  ]
}

useSeoMeta({
  title: 'HCI · HOOD CABALS',
  description: 'Hood Cabal Intelligence: the bot\'s alert track record with every miss included, the top callers, and live token, NFT and wallet intel for holders.',
})
</script>

<template>
  <section aria-labelledby="hci-title" class="relative pb-20 pt-[calc(var(--nav-h)+3.5rem)] md:pb-28 md:pt-[calc(var(--nav-h)+5rem)]">
    <div class="hc-container">
      <SectionHeading v-if="hasRecord" id="hci-title" eyebrow="Hood Cabal Intelligence" title="The" accent="receipts.">
        Every alert the bot has sent in the last {{ record?.days ?? 30 }} days and how it played out, misses included. Alerts
        show up here 24 hours late: holders get them live in their rooms.
      </SectionHeading>
      <SectionHeading v-else id="hci-title" eyebrow="Hood Cabal Intelligence" title="Know before" accent="you buy.">
        The bot's intel, on the site. Holders can check any token, NFT collection or wallet and see what's trending, with a
        plain Cabal Signal on every answer.
      </SectionHeading>

      <div v-if="hciStatus === 'pending' && !hci" class="grid gap-3 md:grid-cols-3" aria-label="Loading">
        <div v-for="i in 3" :key="i" class="hc-sub h-28 animate-pulse" />
      </div>
      <template v-else-if="record">
        <template v-if="hasRecord">
          <ul v-reveal class="grid grid-cols-2 gap-3 md:grid-cols-4">
            <li class="hc-sub p-4">
              <p class="text-[0.65rem] uppercase tracking-wider text-muted">Alerts</p>
              <p class="mt-1.5 font-head text-3xl font-bold text-ink">{{ formatInt(record.total) }}</p>
              <p class="mt-1 text-[0.7rem] text-muted">last {{ record.days }} days</p>
            </li>
            <li class="hc-sub p-4">
              <p class="text-[0.65rem] uppercase tracking-wider text-muted">Hit 2x+</p>
              <p class="mt-1.5 font-head text-3xl font-bold text-lime">{{ formatInt(record.hits) }}</p>
              <p class="mt-1 text-[0.7rem] text-muted">at any check within 24h</p>
            </li>
            <li class="hc-sub p-4">
              <p class="text-[0.65rem] uppercase tracking-wider text-muted">Hit rate</p>
              <p class="mt-1.5 font-head text-3xl font-bold text-ink">{{ hitRate }}%</p>
              <p class="mt-1 text-[0.7rem] text-muted">of every alert sent</p>
            </li>
            <li class="hc-sub p-4">
              <p class="text-[0.65rem] uppercase tracking-wider text-muted">Median peak</p>
              <p class="mt-1.5 font-head text-3xl font-bold text-ink">{{ formatMultiple(record.medianPeak) }}</p>
              <p class="mt-1 text-[0.7rem] text-muted">the typical alert, not the best</p>
            </li>
          </ul>

          <HcPanel :spotlight="false" class="mt-6 overflow-hidden">
            <div v-if="!record.alerts.length" class="p-8 text-center text-sm text-muted">No alerts old enough to show yet.</div>
            <div v-else class="overflow-x-auto">
              <table class="w-full min-w-[34rem] text-left font-mono text-xs">
                <thead class="border-b border-line-soft text-[0.6rem] uppercase tracking-widest text-muted">
                  <tr>
                    <th scope="col" class="px-4 py-3 font-normal">Token</th>
                    <th scope="col" class="px-4 py-3 font-normal">Date</th>
                    <th scope="col" class="px-4 py-3 text-right font-normal">MC at alert</th>
                    <th scope="col" class="px-4 py-3 text-right font-normal">Peak</th>
                    <th scope="col" class="px-4 py-3 text-right font-normal">At 24h</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="a in alerts" :key="`${a.address}-${a.at}`" class="border-b border-line-soft/60 last:border-0">
                    <td class="px-4 py-2.5">
                      <a :href="dexLink(a)" target="_blank" rel="noopener" class="text-ink hover:text-lime">${{ a.symbol }}</a>
                      <span class="ml-2 text-[0.6rem] uppercase text-muted">{{ a.chain }}</span>
                    </td>
                    <td class="px-4 py-2.5 text-muted">{{ day(a.at) }}</td>
                    <td class="px-4 py-2.5 text-right text-muted">{{ formatCompactUsd(a.marketCap) }}</td>
                    <td class="px-4 py-2.5 text-right" :class="tone(a.peak)">{{ a.peak === null ? '-' : formatMultiple(a.peak) }}</td>
                    <td class="px-4 py-2.5 text-right" :class="tone(a.day)">{{ a.day === null ? '-' : formatMultiple(a.day) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-3 border-t border-line-soft px-4 py-3">
              <p class="text-[0.7rem] text-muted">Peak is the best of the 1h, 6h and 24h checks. Not financial advice.</p>
              <button
                v-if="record.alerts.length > 12"
                type="button"
                class="font-mono text-[0.65rem] uppercase tracking-widest text-muted hover:text-lime"
                @click="showAll = !showAll"
              >{{ showAll ? 'Show less' : `Show all ${record.alerts.length}` }}</button>
            </div>
          </HcPanel>

        </template>

        <section v-if="hasCallers" aria-labelledby="callers-title" :class="hasRecord ? 'mt-14' : ''">
          <div class="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p class="hc-label text-lime">Top callers</p>
              <h2 id="callers-title" class="mt-2 font-head text-3xl font-bold uppercase italic text-ink md:text-4xl">Who calls it <span class="text-lime">right.</span></h2>
            </div>
            <div class="flex gap-1" role="tablist" aria-label="Period">
              <button
                v-for="p in (['7d', '30d', 'all'] as const)"
                :key="p"
                type="button"
                role="tab"
                :aria-selected="period === p"
                class="px-3 py-1.5 font-mono text-[0.65rem] uppercase tracking-widest transition-colors"
                :class="period === p ? 'bg-lime/15 text-lime' : 'border border-line-soft text-muted hover:text-ink'"
                @click="period = p"
              >{{ PERIOD_LABEL[p] }}</button>
            </div>
          </div>
          <p class="mt-3 max-w-2xl text-sm text-muted">
            Holders call tokens in their rooms with /call. Ranked by the median peak of their calls, so steady callers beat one lucky moonshot.
            At least 3 scored calls to make the board.
          </p>
          <HcPanel :spotlight="false" class="mt-5 overflow-hidden">
            <div v-if="!hci?.callers[period].length" class="p-8 text-center text-sm text-muted">Nobody has 3 scored calls in this period yet.</div>
            <ol v-else>
              <li
                v-for="(c, i) in hci.callers[period]"
                :key="c.caller"
                class="grid grid-cols-[2rem_1fr_auto] items-center gap-3 border-b border-line-soft/60 px-4 py-3 last:border-0 sm:grid-cols-[2rem_1fr_6rem_6rem_8rem]"
              >
                <span class="font-mono text-xs text-muted">{{ i + 1 }}</span>
                <span class="min-w-0 truncate text-sm text-ink">{{ c.caller }}</span>
                <span class="text-right font-mono text-sm text-lime">{{ formatMultiple(c.median) }}<span class="ml-1 text-[0.6rem] text-muted sm:hidden">median</span></span>
                <span class="hidden text-right font-mono text-xs text-muted sm:block">{{ c.hits }}/{{ c.calls }} hit 2x</span>
                <span class="hidden truncate text-right font-mono text-xs text-muted sm:block">best ${{ c.best.symbol }} {{ formatMultiple(c.best.peak) }}</span>
              </li>
            </ol>
          </HcPanel>
        </section>
      </template>

      <section id="intel-lookup" aria-labelledby="tools-title" class="scroll-mt-[calc(var(--nav-h)+1rem)]" :class="hasRecord || hasCallers ? 'mt-14' : ''">
        <p class="hc-label text-lime">Live intel</p>
        <h2 id="tools-title" class="mt-2 font-head text-3xl font-bold uppercase italic text-ink md:text-4xl">Run a <span class="text-lime">check.</span></h2>
        <p class="mt-3 max-w-2xl text-sm text-muted">
          The bot's /intel and /trending for holders. Paste a token, an NFT collection or a wallet. Every answer ends with a Cabal Signal:
          a plain rule, not a prediction.
        </p>

        <div v-if="!ready" class="hc-sub mt-5 h-32 animate-pulse" aria-label="Loading" />
        <HcPanel v-else-if="!me" :spotlight="false" class="mt-5 grid place-items-center gap-4 p-8 text-center">
          <p class="font-head text-2xl font-bold uppercase italic text-ink">Holders only.</p>
          <p class="max-w-sm text-sm text-muted">Sign in with Telegram. If your linked wallet holds a Hood Cabal, the tools open.</p>
          <TelegramLogin @auth="onTelegram" />
          <p v-if="signInError" class="text-sm text-down" role="alert">{{ signInError }}</p>
        </HcPanel>
        <HcPanel v-else-if="trendingLocked" :spotlight="false" class="mt-5 grid place-items-center gap-3 p-8 text-center">
          <p class="font-head text-2xl font-bold uppercase italic text-ink">Holders only.</p>
          <p class="max-w-md text-sm text-muted">
            Cabal Intel opens for Hood Cabals holders. <NuxtLink to="/me" class="text-lime hover:underline">Link the wallet that holds one.</NuxtLink>
          </p>
        </HcPanel>

        <template v-else>
          <form class="hc-sub mt-5 flex flex-col gap-3 p-3 sm:flex-row sm:items-center" @submit.prevent="lookup">
            <label for="intel-query" class="sr-only">Token, collection or wallet</label>
            <div class="flex min-w-0 flex-1 items-center gap-3 px-2">
              <span class="font-mono text-sm text-muted" aria-hidden="true">&gt;</span>
              <input
                id="intel-query"
                v-model.trim="query"
                autocomplete="off"
                autocapitalize="off"
                spellcheck="false"
                required
                minlength="3"
                maxlength="200"
                placeholder="Token address, wallet or opensea.io link"
                class="min-w-0 flex-1 bg-transparent py-2 font-mono text-base text-ink placeholder:text-muted/60 focus:outline-none"
              />
            </div>
            <HcButton :label="looking ? 'Checking' : 'Run intel'" type="submit" :disabled="looking" />
          </form>
          <p v-if="lookupError" class="mt-3 text-sm text-down" role="alert">{{ lookupError }}</p>

          <HcPanel v-if="result" :spotlight="false" class="mt-4 p-5 md:p-6" aria-live="polite">
            <template v-if="result.kind === 'token'">
              <div class="flex flex-wrap items-start justify-between gap-3">
                <div class="min-w-0">
                  <p class="hc-label !text-[0.6rem] text-muted">Token · {{ result.token.chain }}</p>
                  <p class="mt-1 truncate font-head text-2xl font-bold text-ink">${{ result.token.symbol ?? '?' }} <span class="text-base font-normal text-muted">{{ result.token.name }}</span></p>
                  <p class="mt-1 truncate font-mono text-[0.7rem] text-muted">{{ result.token.address }}</p>
                </div>
                <p class="font-mono text-xs">Risk <span class="font-bold" :class="RISK_TONE[result.token.risk.level]">{{ result.token.risk.level }}</span></p>
              </div>
              <dl class="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 font-mono text-xs sm:grid-cols-3">
                <div v-for="[k, v] in tokenRows(result.token)" :key="k" class="flex justify-between gap-3 border-b border-line-soft/60 py-1.5">
                  <dt class="text-muted">{{ k }}</dt>
                  <dd class="text-right text-ink">{{ v }}</dd>
                </div>
              </dl>
              <p v-if="result.token.honeypot" class="mt-3 text-sm font-bold text-down">Honeypot: this token can't be sold.</p>
              <ul v-if="result.token.risk.reasons.length" class="mt-3 grid gap-1 text-[0.8rem] text-muted">
                <li v-for="r in result.token.risk.reasons.slice(0, 5)" :key="r">· {{ r }}</li>
              </ul>
              <div class="mt-4 flex flex-wrap gap-3 font-mono text-[0.7rem] uppercase tracking-widest">
                <a v-if="result.token.url" :href="result.token.url" target="_blank" rel="noopener" class="text-lime hover:underline">Chart</a>
                <a v-for="s in result.token.socials.slice(0, 4)" :key="s.url" :href="s.url" target="_blank" rel="noopener nofollow" class="text-muted hover:text-lime">{{ s.label }}</a>
              </div>
            </template>

            <template v-else-if="result.kind === 'collection'">
              <p class="hc-label !text-[0.6rem] text-muted">NFT collection · {{ result.collection.chain }}</p>
              <p class="mt-1 font-head text-2xl font-bold text-ink">{{ result.collection.name }}</p>
              <dl class="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 font-mono text-xs sm:grid-cols-3">
                <div v-for="[k, v] in collectionRows(result.collection)" :key="k" class="flex justify-between gap-3 border-b border-line-soft/60 py-1.5">
                  <dt class="text-muted">{{ k }}</dt>
                  <dd class="text-right text-ink">{{ v }}</dd>
                </div>
              </dl>
              <a :href="result.collection.url" target="_blank" rel="noopener" class="mt-4 inline-block font-mono text-[0.7rem] uppercase tracking-widest text-lime hover:underline">OpenSea</a>
            </template>

            <template v-else>
              <p class="hc-label !text-[0.6rem] text-muted">Wallet</p>
              <p class="mt-1 truncate font-mono text-sm text-ink">{{ result.wallet.address }}</p>
              <div class="mt-4 grid gap-5 sm:grid-cols-2">
                <div>
                  <p class="text-[0.65rem] uppercase tracking-wider text-muted">Coins</p>
                  <ul class="mt-2 grid gap-1 font-mono text-xs text-ink">
                    <li v-for="b in result.wallet.balances" :key="b">{{ b }}</li>
                    <li v-if="!result.wallet.balances.length" class="text-muted">None found</li>
                  </ul>
                  <p v-if="result.wallet.tokenCount !== null" class="mt-2 font-mono text-xs text-muted">{{ result.wallet.tokenCount }} different tokens</p>
                </div>
                <div v-if="result.wallet.family === 'evm'">
                  <p class="text-[0.65rem] uppercase tracking-wider text-muted">NFTs ({{ result.wallet.nftTotal }}{{ result.wallet.nftTotal >= 50 ? '+' : '' }})</p>
                  <ul class="mt-2 grid gap-1 font-mono text-xs text-ink">
                    <li v-for="n in result.wallet.nfts.slice(0, 8)" :key="n.collection">{{ n.collection }} × {{ n.count }}</li>
                    <li v-if="!result.wallet.nfts.length" class="text-muted">None</li>
                  </ul>
                  <p v-if="result.wallet.hoodCabals !== null" class="mt-2 font-mono text-xs" :class="result.wallet.hoodCabals ? 'text-lime' : 'text-muted'">
                    {{ result.wallet.hoodCabals ? `Holds ${result.wallet.hoodCabals} Hood Cabals` : 'Holds no Hood Cabals' }}
                  </p>
                </div>
              </div>
            </template>

            <div v-if="result.kind !== 'wallet'" class="mt-5 border-t border-line-soft pt-4">
              <span class="px-2 py-0.5 font-mono text-[0.65rem] uppercase tracking-widest" :class="SIGNAL_TONE[result.signal.label]">Cabal Signal: {{ result.signal.label }}</span>
              <p class="mt-2 text-sm text-muted">{{ result.signal.why }}</p>
            </div>
          </HcPanel>

          <div class="mt-10 grid gap-6 lg:grid-cols-2">
            <HcPanel :spotlight="false" class="overflow-hidden">
              <div class="flex flex-wrap items-center justify-between gap-3 border-b border-line-soft px-4 py-3">
                <p class="hc-label !text-[0.6rem] text-lime">Trending tokens</p>
                <div class="flex gap-1">
                  <button
                    v-for="n in trending?.networks ?? []"
                    :key="n.id"
                    type="button"
                    class="px-2 py-1 font-mono text-[0.6rem] uppercase tracking-widest transition-colors"
                    :class="network === n.id ? 'bg-lime/15 text-lime' : 'text-muted hover:text-ink'"
                    @click="network = n.id"
                  >{{ n.name }}</button>
                </div>
              </div>
              <div v-if="!trending" class="h-48 animate-pulse" />
              <ol v-else-if="trending.tokens.length">
                <li v-for="t in trending.tokens" :key="t.address" class="border-b border-line-soft/60 last:border-0">
                  <button type="button" class="grid w-full grid-cols-[1fr_auto_auto] items-center gap-3 px-4 py-2.5 text-left font-mono text-xs hover:bg-lime/5" @click="lookupAddress(t.address)">
                    <span class="min-w-0 truncate text-ink">${{ t.symbol }}</span>
                    <span class="text-muted">{{ formatCompactUsd(t.marketCapUsd) }}</span>
                    <span class="w-16 text-right" :class="(t.change24hPct ?? 0) >= 0 ? 'text-lime' : 'text-down'">{{ pct(t.change24hPct) }}</span>
                  </button>
                </li>
              </ol>
              <p v-else class="p-6 text-center text-sm text-muted">Nothing trending came back. Try another chain.</p>
            </HcPanel>

            <HcPanel :spotlight="false" class="overflow-hidden">
              <div class="border-b border-line-soft px-4 py-3">
                <p class="hc-label !text-[0.6rem] text-lime">Busiest on Robinhood Chain</p>
              </div>
              <div v-if="!trending" class="h-48 animate-pulse" />
              <ol v-else-if="trending.collections.length">
                <li v-for="c in trending.collections" :key="c.slug" class="grid grid-cols-[1fr_auto_auto] items-center gap-3 border-b border-line-soft/60 px-4 py-2.5 font-mono text-xs last:border-0">
                  <a :href="c.url" target="_blank" rel="noopener" class="min-w-0 truncate text-ink hover:text-lime">{{ c.name }}</a>
                  <span class="text-muted">floor {{ coin(c.floor) }} {{ c.symbol }}</span>
                  <span class="w-20 text-right text-ink">{{ c.sales24h }} sales</span>
                </li>
              </ol>
              <p v-else class="p-6 text-center text-sm text-muted">No collection sales in the last 24 hours.</p>
            </HcPanel>
          </div>
        </template>
      </section>
    </div>
  </section>
</template>
