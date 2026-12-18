// Loaded in the browser only: the pages are cached publicly at the edge, so nothing personal is rendered on the server.
export function useAccount() {
  const { data, status, refresh } = useFetch<Me | null>('/api/me', { key: 'me', server: false, default: () => null })

  const me = computed(() => data.value)
  const ready = computed(() => status.value === 'success' || status.value === 'error')

  async function signIn(login: Record<string, string | number>) {
    await $fetch('/api/auth/telegram', { method: 'POST', body: login })
    await refresh()
  }

  async function signOut() {
    await $fetch('/api/auth/logout', { method: 'POST' }).catch(() => {})
    data.value = null
  }

  return { me, ready, refresh, signIn, signOut }
}
