import { CONFIG_FALLBACK } from '~/data/config-fallback'
import { buildRules } from '~/data/rules'

/** Live rules from the bot, shared by every section through one request. Falls back to a bundled snapshot. */
export function useCabalRules() {
  const { data } = useFetch<CabalConfig>('/api/config', { key: 'cabal-config' })
  return computed(() => buildRules(data.value ?? CONFIG_FALLBACK))
}
