// The signed-in member's missions, spin and shop state. Browser only, like useAccount.
export function usePlay() {
  const { me, ready } = useAccount()
  const { data, status, execute, refresh } = useFetch<PlayState>('/api/me/play', { key: 'play', server: false, immediate: false })
  watch(me, (m) => m && execute(), { immediate: true })

  const play = computed(() => (me.value ? data.value : null))
  const loading = computed(() => !ready.value || (!!me.value && status.value !== 'success' && status.value !== 'error'))

  return { me, play, loading, refresh }
}
