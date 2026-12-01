<template>
  <section id="network" aria-labelledby="network-title" class="relative py-20 md:py-28">
    <div class="hc-container">
      <SectionHeading id="network-title" index="01" eyebrow="The Network" title="One network." accent="Every move counts.">
        Your Dossier tracks everything you do. Missions pay XP, the Spin pays luck, the Leaderboard keeps score and the
        Shop is where you spend it. Below is a preview — the live version runs inside the bot.
      </SectionHeading>

      <div class="grid gap-4 md:gap-5 lg:grid-cols-2">
        <DossierPreview class="lg:col-span-2" />
        <MissionsPreview />
        <LeaderboardPreview />
        <SpinPreview />
        <div class="grid gap-4 md:gap-5">
          <ShopPreview />
          <TelegramCard />
        </div>
      </div>
    </div>
  </section>
</template>
