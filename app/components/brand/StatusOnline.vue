<script setup lang="ts">
withDefaults(defineProps<{ label?: string; offline?: boolean }>(), { label: 'HCI: ONLINE', offline: false })
</script>

<template>
  <span class="inline-flex items-center gap-2 font-mono text-[0.7rem] tracking-[0.18em]" :class="offline ? 'text-muted' : 'text-lime'">
    <span class="relative inline-flex size-2" aria-hidden="true">
      <span v-if="!offline" class="status-ping absolute inset-0 rounded-full bg-lime" />
      <span class="relative size-2 rounded-full" :class="offline ? 'bg-muted/60' : 'bg-lime shadow-[0_0_10px_var(--lime)]'" />
    </span>
    {{ label }}
  </span>
</template>

<style scoped>
.status-ping { animation: ping 2.2s var(--ease) infinite; }
@keyframes ping {
  0% { transform: scale(1); opacity: 0.7; }
  80%, 100% { transform: scale(2.8); opacity: 0; }
}
</style>
