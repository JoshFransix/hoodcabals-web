<script setup lang="ts">
import { LORE, LORE_META } from '~/data/lore'
</script>

<template>
  <section id="lore" aria-labelledby="lore-title" class="relative py-20 md:py-28">
    <div class="hc-container">
      <SectionHeading id="lore-title" index="04" eyebrow="Lore" title="The file" accent="they buried.">
        Recovered from a dead drop. Parts of it are still blacked out. Hover or tap to read them.
      </SectionHeading>

      <article v-reveal class="doc hc-frame relative overflow-hidden">
        <div class="scan pointer-events-none absolute inset-0" aria-hidden="true" />

        <!-- header strip -->
        <div class="relative flex flex-wrap items-center justify-between gap-3 border-b border-line-soft px-5 py-3 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted md:px-8">
          <span class="flex items-center gap-2"><span class="size-1.5 animate-pulse bg-lime" aria-hidden="true" /> HCI · Internal</span>
          <span>Do not distribute</span>
        </div>

        <div class="relative grid gap-8 p-5 md:p-8 lg:grid-cols-[15rem_1fr] lg:gap-12 lg:p-10">
          <!-- file metadata -->
          <aside class="relative">
            <dl class="grid grid-cols-2 gap-x-4 gap-y-3 font-mono text-xs uppercase lg:grid-cols-1">
              <div v-for="[k, v] in LORE_META" :key="k">
                <dt class="text-[0.62rem] tracking-[0.2em] text-muted">{{ k }}</dt>
                <dd class="mt-0.5 text-ink">{{ v }}</dd>
              </div>
            </dl>
            <p class="stamp mt-8 hidden font-head text-xl font-bold uppercase tracking-[0.18em] lg:inline-block" aria-hidden="true">Classified</p>
          </aside>

          <!-- body -->
          <div v-reveal="{ children: true }" class="space-y-5 font-mono text-[0.95rem] leading-[1.85] text-ink/85 md:text-base">
            <p v-for="(para, i) in LORE" :key="i">
              <template v-for="(piece, j) in para" :key="j">
                <Redacted v-if="piece.r">{{ piece.t }}</Redacted>
                <template v-else>{{ piece.t }}</template>
              </template>
            </p>
            <p class="pt-2 text-sm text-lime-dim">// END OF EXCERPT · HCI</p>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.doc { --frame-line: var(--line); }
.scan {
  background: url('/assets/patterns/scanlines.svg');
  opacity: 0.35;
  mix-blend-mode: overlay;
}
.stamp {
  color: var(--lime);
  border: 2px solid var(--lime);
  padding: 0.3em 0.7em;
  transform: rotate(-8deg);
  opacity: 0.75;
  box-shadow: 0 0 18px rgba(183, 255, 0, 0.18), inset 0 0 12px rgba(183, 255, 0, 0.12);
}
</style>
