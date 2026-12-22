<template>
  <main class="flex min-h-screen flex-col items-center justify-center gap-4 px-4">
    <h1 class="text-4xl font-bold">{{ error.status }}</h1>
    <p class="text-muted-foreground">{{ message }}</p>
    <BaseButton @click="clearError({ redirect: '/' })">{{ t('ErrorPage.home') }}</BaseButton>
  </main>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'

const { error } = defineProps<{ error: NuxtError }>()

const { t } = useI18n()

const message = computed(() => t(error.status === 404 ? 'ErrorPage.notFound' : 'ErrorPage.generic'))

useSiteHead()
useHead({ title: message })
</script>
