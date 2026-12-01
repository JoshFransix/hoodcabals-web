// Live collection stats from OpenSea. The API key stays on the server (runtimeConfig.openseaApiKey,
// set via NUXT_OPENSEA_API_KEY). Cached for 5 minutes here and at Vercel's CDN.

const SLUG = 'robinhood-cabals'
const BASE = `https://api.opensea.io/api/v2/collections/${SLUG}`

const CHAIN_LABELS: Record<string, string> = {
  robinhood: 'Robinhood Chain',
  ethereum: 'Ethereum',
  base: 'Base',
  arbitrum: 'Arbitrum',
}

interface OsCollection {
  name: string
  opensea_url: string
  total_supply?: number
  contracts?: { address: string; chain: string }[]
  pricing_currencies?: { listing_currency?: { symbol?: string; usd_price?: string } }
}
interface OsStats {
  total: {
    volume?: number
    volume_symbol?: string
    sales?: number
    num_owners?: number
    floor_price?: number | null
    floor_price_symbol?: string
  }
}

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null)

export default defineCachedEventHandler(
  async (event): Promise<CollectionStats> => {
    const { openseaApiKey } = useRuntimeConfig(event)
    if (!openseaApiKey) {
      throw createError({ statusCode: 503, statusMessage: 'Collection stats are not configured' })
    }

    const headers = { 'x-api-key': openseaApiKey, accept: 'application/json' }
    let col: OsCollection, stats: OsStats
    try {
      ;[col, stats] = await Promise.all([
        $fetch<OsCollection>(BASE, { headers, timeout: 8000 }),
        $fetch<OsStats>(`${BASE}/stats`, { headers, timeout: 8000 }),
      ])
    } catch (err) {
      console.error('[api/collection] OpenSea request failed:', (err as Error).message)
      throw createError({ statusCode: 502, statusMessage: 'Could not reach OpenSea' })
    }

    const contract = col.contracts?.[0]
    const chainId = contract?.chain ?? 'robinhood'
    const floor = num(stats.total.floor_price)
    const usdRate = Number(col.pricing_currencies?.listing_currency?.usd_price)

    setResponseHeader(event, 'cache-control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=600')

    return {
      name: col.name,
      slug: SLUG,
      openseaUrl: col.opensea_url,
      supply: num(col.total_supply),
      holders: num(stats.total.num_owners),
      floor: {
        value: floor,
        symbol: stats.total.floor_price_symbol || 'ETH',
        usd: floor != null && Number.isFinite(usdRate) ? floor * usdRate : null,
      },
      volume: { value: num(stats.total.volume), symbol: stats.total.volume_symbol || 'ETH' },
      sales: num(stats.total.sales),
      chain: { id: chainId, label: CHAIN_LABELS[chainId] ?? chainId },
      contract: contract?.address ?? null,
      updatedAt: new Date().toISOString(),
    }
  },
  { name: 'opensea-collection', maxAge: 300, swr: true, getKey: () => SLUG },
)
