import {
  BaseError,
  ContractFunctionRevertedError,
  createPublicClient,
  createWalletClient,
  custom,
  getAddress,
  http,
  UserRejectedRequestError,
  type Address,
  type Hash,
} from 'viem'

const stakingAbi = [
  { type: 'function', name: 'collection', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
  { type: 'function', name: 'lockPeriod', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint64' }] },
  { type: 'function', name: 'cap', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { type: 'function', name: 'open', stateMutability: 'view', inputs: [], outputs: [{ type: 'bool' }] },
  { type: 'function', name: 'totalStaked', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { type: 'function', name: 'stakedTokens', stateMutability: 'view', inputs: [{ type: 'address' }], outputs: [{ type: 'uint256[]' }] },
  { type: 'function', name: 'positions', stateMutability: 'view', inputs: [{ type: 'uint256' }], outputs: [{ type: 'address' }, { type: 'uint64' }] },
  { type: 'function', name: 'stake', stateMutability: 'nonpayable', inputs: [{ type: 'uint256[]' }], outputs: [] },
  { type: 'function', name: 'unstake', stateMutability: 'nonpayable', inputs: [{ type: 'uint256[]' }], outputs: [] },
  { type: 'error', name: 'StakingClosed', inputs: [] },
  { type: 'error', name: 'CapReached', inputs: [] },
  { type: 'error', name: 'BadBatch', inputs: [] },
  { type: 'error', name: 'NotCollection', inputs: [] },
  { type: 'error', name: 'NotStaker', inputs: [{ type: 'uint256' }] },
  { type: 'error', name: 'StillLocked', inputs: [{ type: 'uint256' }, { type: 'uint64' }] },
] as const

const nftAbi = [
  { type: 'function', name: 'isApprovedForAll', stateMutability: 'view', inputs: [{ type: 'address' }, { type: 'address' }], outputs: [{ type: 'bool' }] },
  { type: 'function', name: 'setApprovalForAll', stateMutability: 'nonpayable', inputs: [{ type: 'address' }, { type: 'bool' }], outputs: [] },
  { type: 'function', name: 'supportsInterface', stateMutability: 'view', inputs: [{ type: 'bytes4' }], outputs: [{ type: 'bool' }] },
  { type: 'function', name: 'balanceOf', stateMutability: 'view', inputs: [{ type: 'address' }], outputs: [{ type: 'uint256' }] },
  { type: 'function', name: 'tokenOfOwnerByIndex', stateMutability: 'view', inputs: [{ type: 'address' }, { type: 'uint256' }], outputs: [{ type: 'uint256' }] },
] as const

const ENUMERABLE = '0x780e9d63'
const MAX_BATCH = 50

const REVERTS: Record<string, string> = {
  StakingClosed: 'Staking is closed right now.',
  CapReached: 'The staking cap is full. Try fewer NFTs, or check back when it opens up.',
  NotStaker: 'Only the wallet that staked an NFT can unstake it.',
  StillLocked: 'That NFT is still in its lock period.',
  BadBatch: `Pick between 1 and ${MAX_BATCH} NFTs at a time.`,
}

export interface StakedNft extends StakingNft {
  unlockAt: number
}

export type TxStep = 'idle' | 'switching' | 'approving' | 'staking' | 'unstaking' | 'confirming'

function explain(err: unknown): string {
  if (err instanceof BaseError) {
    if (err.walk((e) => e instanceof UserRejectedRequestError)) return 'Rejected in your wallet.'
    const revert = err.walk((e) => e instanceof ContractFunctionRevertedError) as ContractFunctionRevertedError | null
    const name = revert?.data?.errorName
    if (name && REVERTS[name]) return REVERTS[name]
    return err.shortMessage
  }
  if ((err as { code?: number }).code === 4001) return 'Rejected in your wallet.'
  return 'Something went wrong. Try again.'
}

export function useStaking() {
  const runtime = useRuntimeConfig().public
  const { data: cfg } = useFetch<CabalConfig>('/api/config', { key: 'cabal-config' })
  const { me, refresh: refreshMe } = useAccount()

  const target = computed(() => {
    const contract = runtime.stakingContract || cfg.value?.staking?.contract || null
    const chainId = Number(runtime.stakingChainId) || cfg.value?.staking?.chainId || 4663
    const chain = ROBINHOOD_CHAINS[chainId]
    return contract && chain ? { address: getAddress(contract), chain } : null
  })

  const info = ref<{ collection: Address; lockPeriod: number; cap: number; open: boolean; totalStaked: number } | null>(null)
  const account = ref<Address | null>(null)
  const walletChainId = ref<number | null>(null)
  const owned = ref<StakingNft[]>([])
  const staked = ref<StakedNft[]>([])
  const approved = ref(false)
  const loadingNfts = ref(false)
  const step = ref<TxStep>('idle')
  const error = ref('')
  const lastTx = ref<Hash | null>(null)

  let provider: Eip1193Provider | null = null
  let enumerable = false
  const returned = new Set<string>()

  const publicClient = computed(() => (target.value ? createPublicClient({ chain: target.value.chain, transport: http() }) : null))
  const wrongChain = computed(() => !!account.value && !!target.value && walletChainId.value !== target.value.chain.id)
  const linkedMismatch = computed(() => {
    const linked = me.value?.walletAddress
    return !!linked && !!account.value && linked.toLowerCase() !== account.value.toLowerCase()
  })
  const explorerTx = computed(() => (lastTx.value && target.value ? `${target.value.chain.blockExplorers!.default.url}/tx/${lastTx.value}` : null))

  async function loadInfo() {
    const client = publicClient.value
    const t = target.value
    if (!client || !t) return
    const read = <N extends 'collection' | 'lockPeriod' | 'cap' | 'open' | 'totalStaked'>(functionName: N) =>
      client.readContract({ address: t.address, abi: stakingAbi, functionName })
    const [collection, lockPeriod, cap, open, totalStaked] = await Promise.all([read('collection'), read('lockPeriod'), read('cap'), read('open'), read('totalStaked')])
    info.value = { collection, lockPeriod: Number(lockPeriod), cap: Number(cap), open, totalStaked: Number(totalStaked) }
    enumerable = await client
      .readContract({ address: collection, abi: nftAbi, functionName: 'supportsInterface', args: [ENUMERABLE] })
      .catch(() => false)
  }

  async function artwork(owner: Address): Promise<StakingNft[]> {
    return $fetch<StakingNft[]>('/api/staking/nfts', { query: { owner } }).catch(() => [])
  }

  async function ownedOnChain(client: NonNullable<typeof publicClient.value>, collection: Address, who: Address): Promise<StakingNft[]> {
    const count = Number(await client.readContract({ address: collection, abi: nftAbi, functionName: 'balanceOf', args: [who] }))
    const ids = await Promise.all(
      Array.from({ length: Math.min(count, 200) }, (_, i) =>
        client.readContract({ address: collection, abi: nftAbi, functionName: 'tokenOfOwnerByIndex', args: [who, BigInt(i)] }),
      ),
    )
    return ids.map((id) => ({ id: id.toString(), name: null, image: null }))
  }

  async function loadAccount() {
    const client = publicClient.value
    const t = target.value
    const who = account.value
    if (!client || !t || !who || !info.value) return
    loadingNfts.value = true
    try {
      const [isApproved, stakedIds] = await Promise.all([
        client.readContract({ address: info.value.collection, abi: nftAbi, functionName: 'isApprovedForAll', args: [who, t.address] }),
        client.readContract({ address: t.address, abi: stakingAbi, functionName: 'stakedTokens', args: [who] }),
      ])
      approved.value = isApproved

      const positions = await Promise.all(
        stakedIds.map((id) => client.readContract({ address: t.address, abi: stakingAbi, functionName: 'positions', args: [id] })),
      )
      const [wallet, vault] = await Promise.all([
        enumerable ? ownedOnChain(client, info.value.collection, who) : artwork(who),
        enumerable || !stakedIds.length ? Promise.resolve([]) : artwork(t.address),
      ])
      const art = new Map(vault.map((n) => [n.id, n]))
      const stakedSet = new Set(stakedIds.map(String))

      staked.value = stakedIds.map((id, i) => ({
        id: id.toString(),
        name: art.get(id.toString())?.name ?? null,
        image: art.get(id.toString())?.image ?? null,
        unlockAt: Number(positions[i]![1]) * 1000,
      }))
      // OpenSea lags the chain by a little, so drop anything just staked and keep anything just returned
      const inWallet = wallet.filter((n) => !stakedSet.has(n.id))
      for (const id of returned) if (!stakedSet.has(id) && !inWallet.some((n) => n.id === id)) inWallet.push({ id, name: null, image: null })
      owned.value = inWallet.sort((a, b) => Number(a.id) - Number(b.id))
    } finally {
      loadingNfts.value = false
    }
  }

  function onAccounts(accounts: unknown) {
    const [first] = accounts as string[]
    account.value = first ? getAddress(first) : null
    returned.clear()
    if (account.value) loadAccount().catch((err) => (error.value = explain(err)))
  }
  function onChain(id: unknown) {
    walletChainId.value = Number(id)
  }

  async function connect(p: Eip1193Provider) {
    error.value = ''
    provider?.removeListener?.('accountsChanged', onAccounts)
    provider?.removeListener?.('chainChanged', onChain)
    provider = p
    try {
      const accounts = (await p.request({ method: 'eth_requestAccounts' })) as string[]
      walletChainId.value = Number(await p.request({ method: 'eth_chainId' }))
      p.on?.('accountsChanged', onAccounts)
      p.on?.('chainChanged', onChain)
      onAccounts(accounts)
    } catch (err) {
      error.value = explain(err)
    }
  }

  async function switchChain() {
    const chain = target.value?.chain
    if (!provider || !chain) return
    error.value = ''
    step.value = 'switching'
    const hex = `0x${chain.id.toString(16)}`
    try {
      await provider.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: hex }] })
    } catch (err) {
      if ((err as { code?: number }).code !== 4902) {
        error.value = explain(err)
        step.value = 'idle'
        return
      }
      try {
        await provider.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: hex,
            chainName: chain.name,
            nativeCurrency: chain.nativeCurrency,
            rpcUrls: chain.rpcUrls.default.http,
            blockExplorerUrls: [chain.blockExplorers!.default.url],
          }],
        })
      } catch (addErr) {
        error.value = explain(addErr)
      }
    }
    walletChainId.value = Number(await provider.request({ method: 'eth_chainId' }))
    step.value = 'idle'
  }

  async function send(kind: 'approving' | 'staking' | 'unstaking', ids: string[] = []) {
    const client = publicClient.value
    const t = target.value
    if (!client || !t || !provider || !account.value || !info.value) return false
    error.value = ''
    lastTx.value = null
    step.value = kind
    try {
      const wallet = createWalletClient({ account: account.value, chain: t.chain, transport: custom(provider) })
      // Simulate first so a revert shows the contract's reason before the wallet asks for a signature
      let hash: Hash
      if (kind === 'approving') {
        const { request } = await client.simulateContract({ account: account.value, address: info.value.collection, abi: nftAbi, functionName: 'setApprovalForAll', args: [t.address, true] })
        hash = await wallet.writeContract(request)
      } else {
        const { request } = await client.simulateContract({
          account: account.value,
          address: t.address,
          abi: stakingAbi,
          functionName: kind === 'staking' ? 'stake' : 'unstake',
          args: [ids.map((id) => BigInt(id))],
        })
        hash = await wallet.writeContract(request)
      }
      lastTx.value = hash
      step.value = 'confirming'
      const receipt = await client.waitForTransactionReceipt({ hash })
      if (receipt.status !== 'success') throw new Error('reverted')
      if (kind === 'unstaking') for (const id of ids) returned.add(id)
      if (kind === 'staking') for (const id of ids) returned.delete(id)
      await Promise.all([loadInfo(), loadAccount()])
      if (kind !== 'approving' && me.value) await $fetch('/api/me/refresh', { method: 'POST' }).then(() => refreshMe()).catch(() => {})
      return true
    } catch (err) {
      error.value = (err as Error).message === 'reverted' ? 'The transaction failed on chain.' : explain(err)
      return false
    } finally {
      step.value = 'idle'
    }
  }

  onBeforeUnmount(() => {
    provider?.removeListener?.('accountsChanged', onAccounts)
    provider?.removeListener?.('chainChanged', onChain)
  })

  return {
    target,
    info,
    account,
    wrongChain,
    linkedMismatch,
    owned,
    staked,
    approved,
    loadingNfts,
    step,
    error,
    explorerTx,
    maxBatch: MAX_BATCH,
    dailyXp: computed(() => cfg.value?.staking?.dailyXpPerNft ?? 50),
    poolWeight: computed(() => cfg.value?.staking?.poolWeight ?? 2),
    loadInfo,
    connect,
    switchChain,
    approve: () => send('approving'),
    stake: (ids: string[]) => send('staking', ids),
    unstake: (ids: string[]) => send('unstaking', ids),
  }
}
