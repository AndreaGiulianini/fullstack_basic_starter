<template>
  <div class="text-center">
    <!-- biome-ignore lint/a11y/noHeaderScope: here it is a prop of I18nT, not the attribute of a table header -->
    <I18nT keypath="HomePage.title" scope="global" tag="h1" class="mb-4 text-4xl font-bold">
      <template #framework>
        <a href="https://nuxt.com" class="text-primary hover:underline" target="_blank" rel="noopener noreferrer">Nuxt</a>
      </template>
    </I18nT>

    <p class="mb-2 text-muted-foreground">{{ t('HomePage.subtitle') }}</p>
    <p class="mb-8 text-sm text-muted-foreground">{{ error ? t('HomePage.apiDown') : t('HomePage.apiUp') }}</p>

    <h2 class="mb-4 text-2xl font-semibold">{{ t('Counter.title') }}</h2>
    <CounterPanel />
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()

useSeoMeta({ description: () => t('HomePage.subtitle') })

// Fetched during the server render and reused by the browser on hydration
const { error } = await useFetch<HealthResponse>('/api/health')
</script>
