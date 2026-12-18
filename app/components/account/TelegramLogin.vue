<script setup lang="ts">
const emit = defineEmits<{ auth: [login: Record<string, string | number>] }>()

const host = ref<HTMLElement>()
const { telegramBot } = useRuntimeConfig().public
const globals = () => window as unknown as Record<string, unknown>

onMounted(() => {
  globals().onTelegramAuth = (login: Record<string, string | number>) => emit('auth', login)
  const script = document.createElement('script')
  script.src = 'https://telegram.org/js/telegram-widget.js?22'
  script.async = true
  script.dataset.telegramLogin = telegramBot
  script.dataset.size = 'large'
  script.dataset.radius = '0'
  script.dataset.requestAccess = 'write'
  script.dataset.onauth = 'onTelegramAuth(user)'
  host.value!.appendChild(script)
})

onBeforeUnmount(() => {
  delete globals().onTelegramAuth
})
</script>

<template>
  <div ref="host" class="grid min-h-10 place-items-center" />
</template>
