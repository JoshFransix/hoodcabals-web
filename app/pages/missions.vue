<script setup lang="ts">
const { me, play, loading, refresh } = usePlay()
const { data: cfg } = useFetch<CabalConfig>('/api/config', { key: 'cabal-config' })

const busy = ref<string | null>(null)
const flash = ref<{ text: string; tone: 'lime' | 'down' } | null>(null)
let flashTimer: ReturnType<typeof setTimeout> | undefined
function say(text: string, tone: 'lime' | 'down' = 'lime') {
  flash.value = { text, tone }
  clearTimeout(flashTimer)
  flashTimer = setTimeout(() => (flash.value = null), 5000)
}
const onKey = (e: KeyboardEvent) => e.key === 'Escape' && (draft.value = null)
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  clearTimeout(flashTimer)
  window.removeEventListener('keydown', onKey)
})

async function run<T>(key: string, call: () => Promise<T>, done: (r: T) => string) {
  busy.value = key
  try {
    say(done(await call()))
    await refresh()
  } catch (err) {
    say(errorText(err, 'That didn\'t go through. Try again.'), 'down')
  } finally {
    busy.value = null
  }
}

const rankLine = (rankUp: string | null) => (rankUp ? ` Rank up: ${rankUp}.` : '')

const checkin = () =>
  run('checkin', () => $fetch<{ gained: number; streak: number; rankUp: string | null }>('/api/me/checkin', { method: 'POST' }), (r) =>
    `+${r.gained} XP. Day ${r.streak} of your streak.${rankLine(r.rankUp)}`)

const claim = (m: PlayMission) =>
  run(`m${m.id}`, () => $fetch<{ xp: number; rep: number; rankUp: string | null }>(`/api/me/missions/${m.id}/claim`, { method: 'POST' }), (r) =>
    `+${r.xp} XP${r.rep ? `, +${r.rep} reputation` : ''}.${rankLine(r.rankUp)}`)

type Draft = { kind: 'alpha' | 'report' | 'mission'; missionId?: number; title: string; prompt: string }
const draft = ref<Draft | null>(null)
const content = ref('')

function openDraft(d: Draft) {
  draft.value = d
  content.value = ''
}

async function submit() {
  const d = draft.value
  if (!d) return
  await run('submit', () => $fetch('/api/me/missions/submit', { method: 'POST', body: { kind: d.kind, missionId: d.missionId, content: content.value } }), () => {
    draft.value = null
    return 'Sent for review. The bot messages you when an admin looks at it.'
  })
}

const nextCheckin = computed(() => {
  const at = play.value?.checkin?.nextAt
  if (!at) return ''
  const h = Math.max(1, Math.ceil((Date.parse(at) - Date.now()) / 3_600_000))
  return `Next one in ${h}h`
})

const cadenceLabel = (c: PlayMission['cadence']) => (c === 'daily' ? 'Daily' : c === 'weekly' ? 'Weekly' : 'One time')

useSeoMeta({
  title: 'Missions · HOOD CABALS',
  description: 'Daily check-ins, missions and alpha submissions. Earn XP and reputation for the Hood Cabals leaderboard.',
})
</script>

<template>
  <section aria-labelledby="missions-title" class="relative pb-20 pt-[calc(var(--nav-h)+3.5rem)] md:pb-28 md:pt-[calc(var(--nav-h)+5rem)]">
    <div class="hc-container">
      <SectionHeading id="missions-title" eyebrow="Missions" title="Earn your" accent="rank.">
        Check in every day, run missions and bring the network real alpha. XP climbs the leaderboard, reputation shows
        you can be trusted. Same file as the bot.
      </SectionHeading>

      <p v-if="flash" class="hc-sub mb-6 px-4 py-3 text-sm" :class="flash.tone === 'lime' ? 'text-lime' : 'text-down'" role="status">{{ flash.text }}</p>

      <PlayGate :me="me" :play="play" :loading="loading" action="run missions">
        <template #default="{ play: p }">
          <div class="grid gap-4 md:grid-cols-[1fr_1fr]">
            <HcPanel :spotlight="false" class="flex flex-col p-5 md:p-6">
              <p class="hc-label !text-[0.6rem] text-muted">Daily check-in</p>
              <p class="mt-2 font-head text-3xl font-bold text-lime">+{{ p.checkin!.gain }} XP</p>
              <p class="mt-1 text-sm text-muted">
                <template v-if="p.checkin!.streak">{{ p.checkin!.streak }} day streak.</template>
                <template v-else>Start a streak today.</template>
                <template v-if="p.holder"> Holders get double.</template>
              </p>
              <div class="mt-auto pt-5">
                <HcButton
                  v-if="p.checkin!.can"
                  :label="busy === 'checkin' ? 'Checking in' : 'Check in'"
                  :disabled="busy === 'checkin'"
                  @click="checkin"
                />
                <p v-else class="font-mono text-xs uppercase tracking-widest text-muted">Done today · {{ nextCheckin }}</p>
              </div>
            </HcPanel>

            <HcPanel :spotlight="false" class="flex flex-col p-5 md:p-6">
              <p class="hc-label !text-[0.6rem] text-muted">Your XP</p>
              <p class="mt-2 font-head text-3xl font-bold text-ink">{{ formatInt(p.xp) }}</p>
              <p class="mt-1 text-sm text-muted">
                <template v-if="p.boostUntil">2x XP boost on until {{ new Date(p.boostUntil).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }}.</template>
                <template v-else>Spend it in the <NuxtLink to="/shop" class="text-lime hover:underline">shop</NuxtLink> or on extra <NuxtLink to="/spin" class="text-lime hover:underline">spins</NuxtLink>.</template>
              </p>
              <p v-if="p.pendingSubmissions" class="mt-auto pt-5 font-mono text-xs text-muted">
                {{ p.pendingSubmissions }} submission{{ p.pendingSubmissions === 1 ? '' : 's' }} waiting for review
              </p>
            </HcPanel>
          </div>

          <h2 class="hc-label mt-12 text-lime">Always open</h2>
          <ul class="mt-4 grid gap-3 md:grid-cols-2">
            <li v-for="kind in (['alpha', 'report'] as const)" :key="kind">
              <HcPanel :spotlight="false" class="flex h-full flex-col p-5">
                <p class="font-head text-xl font-bold text-ink">{{ p.builtin![kind].label }}</p>
                <p class="mt-1 font-mono text-xs text-lime">+{{ p.builtin![kind].xp }} XP · +{{ p.builtin![kind].rep }} rep</p>
                <p class="mt-2 text-sm text-muted">
                  {{ kind === 'alpha' ? 'A token, wallet or insight worth acting on, with a link and why it matters.' : 'A scam or rug, with the token or link and what gave it away.' }}
                  An admin reviews it first. Low-effort ones cost reputation.
                </p>
                <div class="mt-auto pt-4">
                  <HcButton
                    :label="kind === 'alpha' ? 'Submit alpha' : 'Report'"
                    variant="ghost"
                    size="sm"
                    @click="openDraft({ kind, title: p.builtin![kind].label, prompt: kind === 'alpha' ? 'Your alpha: link and a line on why' : 'What you are reporting, the link and why' })"
                  />
                </div>
              </HcPanel>
            </li>
          </ul>

          <h2 class="hc-label mt-12 text-lime">Missions</h2>
          <HcPanel v-if="!p.missions!.length" :spotlight="false" class="mt-4 p-8 text-center text-sm text-muted">
            No standing missions right now. New ones drop with events and launches.
          </HcPanel>
          <ul v-else class="mt-4 grid gap-3 md:grid-cols-2">
            <li v-for="m in p.missions" :key="m.id">
              <HcPanel :spotlight="false" class="flex h-full flex-col p-5">
                <div class="flex items-start justify-between gap-3">
                  <p class="font-head text-xl font-bold text-ink">{{ m.title }}</p>
                  <span class="shrink-0 border border-line-soft px-2 py-0.5 font-mono text-[0.6rem] uppercase tracking-widest text-muted">{{ cadenceLabel(m.cadence) }}</span>
                </div>
                <p class="mt-1 font-mono text-xs text-lime">+{{ m.xp }} XP<template v-if="m.rep"> · +{{ m.rep }} rep</template><template v-if="m.holdersOnly"> · holders</template></p>
                <p v-if="m.description" class="mt-2 whitespace-pre-line text-sm text-muted">{{ m.description }}</p>
                <div class="mt-auto pt-4">
                  <p v-if="m.done" class="font-mono text-xs uppercase tracking-widest text-lime">
                    {{ m.needsApproval ? 'Sent · in review or done' : 'Done' }}<template v-if="m.cadence !== 'once'"> this {{ m.cadence === 'daily' ? 'day' : 'week' }}</template>
                  </p>
                  <HcButton
                    v-else-if="m.needsApproval"
                    label="Send proof"
                    variant="ghost"
                    size="sm"
                    @click="openDraft({ kind: 'mission', missionId: m.id, title: m.title, prompt: 'A link or short description that proves it' })"
                  />
                  <HcButton v-else :label="busy === `m${m.id}` ? 'Claiming' : 'Claim'" size="sm" :disabled="busy === `m${m.id}`" @click="claim(m)" />
                </div>
              </HcPanel>
            </li>
          </ul>

          <div v-if="draft" class="fixed inset-0 z-50 grid place-items-center bg-bg/80 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="draft-title" @click.self="draft = null">
            <HcPanel :spotlight="false" class="w-full max-w-lg p-6">
              <p id="draft-title" class="font-head text-2xl font-bold uppercase italic text-ink">{{ draft.title }}</p>
              <form class="mt-4 grid gap-4" @submit.prevent="submit">
                <label class="grid gap-1.5">
                  <span class="hc-label !text-[0.6rem] text-muted">{{ draft.prompt }}</span>
                  <textarea
                    v-model="content"
                    rows="5"
                    required
                    minlength="6"
                    maxlength="1000"
                    class="w-full resize-y border border-line-soft bg-transparent px-3 py-2.5 font-mono text-sm text-ink placeholder:text-muted/60 focus:border-lime focus:outline-none"
                  />
                </label>
                <div class="flex items-center justify-end gap-3">
                  <HcButton label="Cancel" variant="ghost" size="sm" :arrow="false" @click="draft = null" />
                  <HcButton :label="busy === 'submit' ? 'Sending' : 'Send for review'" type="submit" size="sm" :disabled="busy === 'submit'" />
                </div>
              </form>
            </HcPanel>
          </div>
        </template>
      </PlayGate>

      <p v-if="cfg" class="mt-12 text-sm text-muted">
        Other ways to earn: hold Hood Cabals for daily streak XP, <NuxtLink to="/stake" class="text-lime hover:underline">stake them</NuxtLink>
        for +{{ cfg.staking?.dailyXpPerNft ?? 50 }} XP each a day, and invite friends for +{{ cfg.xp.referral }} XP each.
      </p>
    </div>
  </section>
</template>
