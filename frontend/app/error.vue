<template>
  <main class="flex min-h-screen flex-col items-center justify-center gap-4 px-4">
    <h1 class="text-4xl font-bold">{{ error.status }}</h1>
    <p class="text-muted-foreground">{{ error.status === 404 ? t('ErrorPage.notFound') : t('ErrorPage.generic') }}</p>
    <BaseButton @click="clearError({ redirect: '/' })">{{ t('ErrorPage.home') }}</BaseButton>
  </main>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{ error: NuxtError }>()

const { t } = useI18n()

// This page replaces app.vue, so it sets the language too
useHead(useLocaleHead({ seo: false }))
</script>
