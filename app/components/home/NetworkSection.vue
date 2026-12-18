<template>
  <section id="network" aria-labelledby="network-title" class="relative py-20 md:py-28">
    <div class="hc-container">
      <SectionHeading id="network-title" index="01" eyebrow="The Network" title="One network." accent="Every move counts.">
        Your Dossier tracks everything you do. Missions and streaks pay XP, staking pays you to hold, the Spin and gift
        boxes pay luck, the Leaderboard keeps score, and the Shop and raffles are where you spend it. The cards below use sample data;
        the real thing runs inside the bot.
      </SectionHeading>

      <div class="grid gap-4 md:gap-5 lg:grid-cols-2">
        <DossierPreview class="lg:col-span-2" />
        <MissionsPreview />
        <LeaderboardPreview />
        <SpinPreview />
        <div class="grid gap-4 md:gap-5">
          <ShopPreview />
          <GiftBoxPreview />
        </div>
        <RafflePreview />
        <StakingPreview />
        <TelegramCard class="lg:col-span-2" />
      </div>
    </div>
  </section>
</template>
