<script setup lang="ts">
defineProps<{ name: NavIconName }>()
</script>

<template>
  <MaskIcon :src="`/brand/icon-${name}.svg`" />
</template>
