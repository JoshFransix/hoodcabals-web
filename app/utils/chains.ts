import { defineChain, type Chain } from 'viem'

const chain = (id: number, name: string, rpc: string, explorer: string, testnet = false) =>
  defineChain({
    id,
    name,
    testnet,
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    rpcUrls: { default: { http: [rpc] } },
    blockExplorers: { default: { name: 'Explorer', url: explorer } },
  })

export const ROBINHOOD_CHAINS: Record<number, Chain> = {
  4663: chain(4663, 'Robinhood Chain', 'https://rpc.mainnet.chain.robinhood.com', 'https://robinhoodchain.blockscout.com'),
  // Hardhat's local node, reachable only through the stakingChainId override
  31337: chain(31337, 'Local chain', 'http://127.0.0.1:8545', 'http://127.0.0.1:8545', true),
  46630: chain(46630, 'Robinhood Chain Testnet', 'https://rpc.testnet.chain.robinhood.com', 'https://explorer.testnet.chain.robinhood.com', true),
}
