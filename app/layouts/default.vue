<template>
  <div class="relative">
    <BackdropLayers />
    <a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-lime focus:px-4 focus:py-2 focus:text-bg">Skip to content</a>
    <SiteNav />
    <main id="main">
      <slot />
    </main>
    <!-- SiteFooter arrives with the CTA/footer step -->
  </div>
</template>
