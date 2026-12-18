<script setup lang="ts">
import type { EarnRow } from '~/data/ranks'

const rules = useCabalRules()

const groups = computed<{ title: string; tag: string; rows: EarnRow[] }[]>(() => [
  { title: 'Members', tag: 'Holder or access code', rows: rules.value.earnEveryone },
  { title: 'Holders', tag: 'Linked wallet', rows: rules.value.earnHolders },
])
</script>

<template>
  <section id="ranks" aria-labelledby="ranks-title" class="relative py-20 md:py-28">
    <div class="hc-container">
      <SectionHeading id="ranks-title" index="03" eyebrow="XP Ranks" title="Earn your" accent="name.">
        Your tier is what you own. Your rank is what you've earned. Every member collects XP in the bot, holders and
        anyone let in with an access code, and XP moves you up five ranks. Check yours any time with <code class="font-mono text-lime">/dossier</code> in the bot.
      </SectionHeading>

      <RankLadder />

      <!-- how XP is earned -->
      <div class="mt-14 md:mt-20">
        <p v-reveal class="hc-label flex items-center gap-3 text-lime">
          How you earn XP
          <span class="h-px w-12 bg-gradient-to-r from-lime to-transparent" aria-hidden="true" />
        </p>

        <div class="mt-5 grid gap-4 md:gap-5 lg:grid-cols-2">
          <HcPanel v-for="g in groups" :key="g.title" v-reveal class="p-5 md:p-6">
            <div class="flex items-baseline justify-between gap-4">
              <h3 class="font-display text-xl uppercase text-ink">{{ g.title }}</h3>
              <span class="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted">{{ g.tag }}</span>
            </div>
            <ul class="mt-4 divide-y divide-line-soft">
              <li v-for="row in g.rows" :key="row.what" class="flex items-start justify-between gap-4 py-3">
                <div class="min-w-0">
                  <p class="font-head text-sm font-bold text-ink">{{ row.what }}</p>
                  <p v-if="row.note" class="mt-0.5 text-[0.8rem] leading-relaxed text-muted">{{ row.note }}</p>
                </div>
                <div class="shrink-0 text-right font-mono text-sm">
                  <p class="text-lime">{{ row.xp }} <span class="text-[0.7rem] text-lime-dim">XP</span></p>
                  <p v-if="row.rep" class="text-[0.7rem] text-muted">{{ row.rep }} rep</p>
                </div>
              </li>
            </ul>
          </HcPanel>
        </div>

        <!-- holding streak ladder -->
        <div v-reveal class="hc-sub mt-4 p-5 md:mt-5 md:p-6">
          <div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <p class="font-head text-sm font-bold text-ink">Holding streaks <span class="font-normal text-muted">· holders</span></p>
            <p class="text-[0.8rem] text-muted">Keep holding, keep earning. The 7-day step also pays +10 rep.</p>
          </div>
          <ol class="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
            <li v-for="(step, i) in rules.streakLadder" :key="step.days" class="streak border border-line-soft px-2 py-3 text-center" :style="{ '--lvl': (i + 1) / rules.streakLadder.length }">
              <p class="font-mono text-[0.65rem] uppercase tracking-[0.15em] text-muted">{{ step.days }} days</p>
              <p class="mt-1 font-mono text-base text-lime">+{{ formatInt(step.xp) }}</p>
            </li>
          </ol>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* each step a little brighter than the last */
.streak { background: rgba(183, 255, 0, calc(var(--lvl) * 0.09)); }
</style>
