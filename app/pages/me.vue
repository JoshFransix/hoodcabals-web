<script setup lang="ts">
const { me, ready, refresh, signIn, signOut } = useAccount()
const signInError = ref('')
const justLinked = ref<WalletLinked | null>(null)

async function onTelegram(login: Record<string, string | number>) {
  signInError.value = ''
  try {
    await signIn(login)
  } catch (err) {
    signInError.value = errorText(err, 'Sign-in failed. Try again.')
  }
}

async function onLinked(result: WalletLinked) {
  justLinked.value = result
  await refresh()
}

const handle = computed(() => (me.value?.username ? `@${me.value.username}` : 'Agent'))

useSeoMeta({ title: 'Your file · HOOD CABALS', robots: 'noindex' })
</script>

<template>
  <section aria-labelledby="me-title" class="relative pb-20 pt-[calc(var(--nav-h)+3.5rem)] md:pb-28 md:pt-[calc(var(--nav-h)+5rem)]">
    <div class="hc-container">
      <SectionHeading id="me-title" eyebrow="Your file" title="Agent" accent="access.">
        Sign in with Telegram to open your full dossier, then link the wallet that holds your Hood Cabals. Same account as
        the bot: your XP, rank and tier carry over.
      </SectionHeading>

      <div v-if="!ready" class="grid gap-4 lg:grid-cols-[20rem_1fr]" aria-label="Loading">
        <div class="hc-sub h-80 animate-pulse" />
        <div class="hc-sub h-56 animate-pulse" />
      </div>

      <HcPanel v-else-if="!me" :spotlight="false" class="mx-auto grid max-w-xl place-items-center gap-5 p-10 text-center md:p-14">
        <img src="/brand/icon-dossier.svg" alt="" width="48" height="48" class="size-12 opacity-70" />
        <p class="font-head text-2xl font-bold uppercase italic text-ink">Identify yourself.</p>
        <p class="max-w-sm text-sm text-muted">
          Telegram confirms who you are. The site never sees your password or your phone number.
        </p>
        <TelegramLogin @auth="onTelegram" />
        <p v-if="signInError" class="text-sm text-down" role="alert">{{ signInError }}</p>
      </HcPanel>

      <template v-else>
        <DossierFile :d="me.dossier" :handle="handle">
          <template #card>
            <button type="button" class="mt-6 font-mono text-[0.65rem] uppercase tracking-widest text-muted hover:text-lime" @click="signOut">
              Sign out
            </button>
          </template>

          <HcPanel :spotlight="false" class="p-5 md:p-6">
            <div class="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p class="hc-label !text-[0.6rem] text-muted">Linked wallet</p>
                <p v-if="me.wallet" class="mt-1 font-mono text-lg text-ink">{{ me.wallet }}</p>
                <p v-else class="mt-1 max-w-md text-sm text-muted">
                  No wallet linked. Link the one holding your Hood Cabals to unlock your tier, rooms and holder XP.
                </p>
              </div>
              <WalletLink :linked="!!me.wallet" :bot-username="me.botUsername" @linked="onLinked" />
            </div>
            <p v-if="justLinked" class="mt-4 text-sm text-lime" aria-live="polite">
              <template v-if="justLinked.tier">Linked. {{ justLinked.nftCount }} held, welcome to {{ justLinked.tier }}. Your rooms are waiting in the bot.</template>
              <template v-else>Linked. No Hood Cabals in this wallet yet.</template>
            </p>
            <p class="mt-4 text-[0.75rem] leading-relaxed text-muted">
              Signing is free and sends no transaction. One wallet per account: linking it here moves it off any other account.
            </p>
          </HcPanel>
        </DossierFile>
      </template>
    </div>
  </section>
</template>
