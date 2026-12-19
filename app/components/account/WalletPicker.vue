<script setup lang="ts">
defineProps<{ wallets: AnnouncedWallet[] }>()
defineEmits<{ pick: [provider: Eip1193Provider] }>()
</script>

<template>
  <div class="grid gap-2 sm:grid-cols-2">
    <button
      v-for="w in wallets"
      :key="w.info.uuid"
      type="button"
      class="hc-sub flex items-center gap-3 p-3 text-left text-sm text-ink transition-colors hover:text-lime"
      @click="$emit('pick', w.provider)"
    >
      <img v-if="walletIcon(w.info.icon)" :src="walletIcon(w.info.icon)!" alt="" width="28" height="28" class="size-7" />
      <span v-else class="grid size-7 place-items-center border border-line font-mono text-xs text-lime">{{ w.info.name.charAt(0) }}</span>
      {{ w.info.name }}
    </button>
  </div>
</template>
