<script setup lang="ts">
const { me, play, loading, refresh } = usePlay()
const { data: cfg } = useFetch<CabalConfig>('/api/config', { key: 'cabal-config' })

const publicItems = computed(() => cfg.value?.shop ?? [])

const buying = ref<string | null>(null)
const errors = ref<Record<string, string>>({})
const bought = ref<Purchase | null>(null)
const followText = ref('')
const followError = ref('')
const followSaving = ref(false)
const followDone = ref('')

async function buy(item: PlayShopItem) {
  buying.value = item.key
  errors.value = { ...errors.value, [item.key]: '' }
  try {
    bought.value = await $fetch<Purchase>(`/api/me/shop/${item.key}/buy`, { method: 'POST' })
    followText.value = ''
    followError.value = ''
    followDone.value = ''
    await refresh()
  } catch (err) {
    errors.value = { ...errors.value, [item.key]: errorText(err, 'That didn\'t go through. Try again.') }
  } finally {
    buying.value = null
  }
}

async function sendFollowUp() {
  const p = bought.value
  if (!p?.followUp) return
  followSaving.value = true
  followError.value = ''
  try {
    const r = await $fetch<{ saved: string | true }>(`/api/me/shop/purchases/${p.purchaseId}/follow-up`, { method: 'POST', body: { text: followText.value } })
    followDone.value = typeof r.saved === 'string' ? `Your dossier title is now ${r.saved}.` : 'Got it. The team will send your prize.'
  } catch (err) {
    followError.value = errorText(err, 'That didn\'t save. Try again.')
  } finally {
    followSaving.value = false
  }
}

const close = () => (bought.value = null)
const onKey = (e: KeyboardEvent) => e.key === 'Escape' && bought.value && (!bought.value.followUp || followDone.value) && close()
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

function blocker(item: PlayShopItem, p: PlayState): string | null {
  if (item.owned) return 'Owned'
  if (item.soldOut) return 'Sold out'
  if (item.holdersOnly && !p.holder) return 'Holders only'
  if (p.xp < item.cost) return `Need ${formatInt(item.cost - p.xp)} more XP`
  return null
}

const REWARD_LABEL: Record<PlayShopItem['reward'], string> = {
  badge: 'Dossier badge',
  title: 'Custom title',
  crate: 'Mystery crate',
  boost: '2x XP boost',
  manual: 'Real prize',
}

useSeoMeta({
  title: 'Cabal Shop · HOOD CABALS',
  description: 'Spend XP on dossier badges, custom titles, crates, boosts and real prizes. Same shop as the Hood Cabals bot.',
})
</script>

<template>
  <section aria-labelledby="shop-title" class="relative pb-20 pt-[calc(var(--nav-h)+3.5rem)] md:pb-28 md:pt-[calc(var(--nav-h)+5rem)]">
    <div class="hc-container">
      <SectionHeading id="shop-title" eyebrow="Cabal Shop" title="Spend your" accent="XP.">
        Badges and titles for your dossier, crates, boosts and real prizes. Paid in XP, same stock as the bot.
      </SectionHeading>

      <PlayGate v-if="me || loading" :me="me" :play="play" :loading="loading" action="shop">
        <template #default="{ play: p }">
          <div class="hc-sub mb-6 flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <p class="font-mono text-sm text-muted">Balance <span class="text-lg text-lime">{{ formatInt(p.xp) }} XP</span></p>
            <NuxtLink to="/missions" class="font-mono text-xs uppercase tracking-widest text-muted hover:text-lime">Earn more</NuxtLink>
          </div>

          <HcPanel v-if="!p.shop!.length" :spotlight="false" class="p-8 text-center text-sm text-muted">
            The shelves are empty right now. New items drop in the bot first.
          </HcPanel>
          <ul v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <li v-for="item in p.shop" :key="item.key">
              <HcPanel :spotlight="false" class="flex h-full flex-col p-5">
                <div class="flex flex-wrap gap-1.5 font-mono text-[0.6rem] uppercase tracking-wider">
                  <span class="bg-lime/15 px-2 py-0.5 text-lime">{{ REWARD_LABEL[item.reward] }}</span>
                  <span v-if="item.holdersOnly" class="border border-line px-2 py-0.5 text-muted">Holders</span>
                  <span v-if="item.left !== null" class="border border-line-soft px-2 py-0.5 text-muted">{{ item.left }} left</span>
                </div>
                <p class="mt-3 font-head text-xl font-bold text-ink">{{ item.label }}</p>
                <p v-if="item.desc" class="mt-1 text-sm text-muted">{{ item.desc }}</p>
                <div class="mt-auto flex items-center justify-between gap-3 pt-5">
                  <p class="font-mono text-lg text-lime">{{ formatInt(item.cost) }} XP</p>
                  <p v-if="blocker(item, p)" class="font-mono text-[0.65rem] uppercase tracking-widest text-muted">{{ blocker(item, p) }}</p>
                  <HcButton v-else :label="buying === item.key ? 'Buying' : 'Buy'" size="sm" :disabled="buying !== null" @click="buy(item)" />
                </div>
                <p v-if="errors[item.key]" class="mt-3 text-sm text-down" role="alert">{{ errors[item.key] }}</p>
              </HcPanel>
            </li>
          </ul>
        </template>
      </PlayGate>

      <template v-else>
        <PlayGate :me="null" :play="null" :loading="false" action="shop" />
        <ul v-if="publicItems.length" class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <li v-for="item in publicItems" :key="item.key" class="hc-sub flex flex-col p-5">
            <p class="font-head text-xl font-bold text-ink">{{ item.label }}</p>
            <p v-if="item.desc" class="mt-1 text-sm text-muted">{{ item.desc }}</p>
            <p class="mt-auto pt-4 font-mono text-lg text-lime">{{ formatInt(item.cost) }} XP</p>
          </li>
        </ul>
      </template>

      <div v-if="bought" class="fixed inset-0 z-50 grid place-items-center bg-bg/80 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="bought-title">
        <HcPanel :spotlight="false" class="w-full max-w-md p-6">
          <p class="hc-label !text-[0.6rem] text-lime">Bought</p>
          <p id="bought-title" class="mt-1 font-head text-2xl font-bold text-ink">{{ bought.label }}</p>

          <template v-if="bought.followUp && !followDone">
            <form class="mt-4 grid gap-3" @submit.prevent="sendFollowUp">
              <label class="grid gap-1.5">
                <span class="text-sm text-muted">{{ bought.followUp.kind === 'title' ? `The title you want on your dossier (2 to ${bought.titleMax} characters)` : bought.note }}</span>
                <input
                  v-model="followText"
                  required
                  minlength="2"
                  :maxlength="bought.followUp.kind === 'title' ? bought.titleMax : 300"
                  class="w-full border border-line-soft bg-transparent px-3 py-2.5 font-mono text-sm text-ink focus:border-lime focus:outline-none"
                />
              </label>
              <p v-if="followError" class="text-sm text-down" role="alert">{{ followError }}</p>
              <div class="flex justify-end">
                <HcButton :label="followSaving ? 'Saving' : 'Save'" type="submit" size="sm" :disabled="followSaving" />
              </div>
            </form>
          </template>
          <template v-else>
            <p class="mt-2 text-sm text-muted" aria-live="polite">{{ followDone || bought.note }}</p>
            <div class="mt-5 flex justify-end">
              <HcButton label="Done" size="sm" :arrow="false" @click="close" />
            </div>
          </template>
        </HcPanel>
      </div>
    </div>
  </section>
</template>
