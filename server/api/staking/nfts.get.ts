// Hood Cabals held by one address, from OpenSea (the collection can't list tokens by owner on chain).
// Also used with the staking contract's address, to show artwork for staked tokens.

const SLUG = 'robinhood-cabals'
const MAX_PAGES = 5

interface OsNft {
  identifier: string
  name?: string | null
  image_url?: string | null
  display_image_url?: string | null
}

export default defineCachedEventHandler(
  async (event): Promise<StakingNft[]> => {
    const { openseaApiKey } = useRuntimeConfig(event)
    if (!openseaApiKey) throw createError({ statusCode: 503, statusMessage: 'NFT lookups are not configured' })

    const owner = String(getQuery(event).owner ?? '').toLowerCase()
    if (!/^0x[0-9a-f]{40}$/.test(owner)) throw createError({ statusCode: 400, statusMessage: 'Bad address' })

    const out: StakingNft[] = []
    let next: string | undefined
    for (let page = 0; page < MAX_PAGES; page++) {
      const res = await $fetch<{ nfts: OsNft[]; next?: string }>(`https://api.opensea.io/api/v2/chain/robinhood/account/${owner}/nfts`, {
        query: { collection: SLUG, limit: 200, next },
        headers: { 'x-api-key': openseaApiKey },
        timeout: 10000,
      }).catch((err) => {
        console.error('[api/staking/nfts] opensea failed:', (err as Error).message)
        throw createError({ statusCode: 502, statusMessage: 'Could not load NFTs' })
      })
      for (const n of res.nfts) out.push({ id: n.identifier, name: n.name ?? null, image: n.display_image_url || n.image_url || null })
      next = res.next || undefined
      if (!next) break
    }

    setResponseHeader(event, 'cache-control', 'public, max-age=15, s-maxage=30')
    return out
  },
  { name: 'staking-nfts', maxAge: 30, getKey: (event) => String(getQuery(event).owner ?? '').toLowerCase() },
)
