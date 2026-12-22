<template>
  <div class="flex min-h-screen flex-col">
    <NuxtRouteAnnouncer />

    <header class="flex justify-end gap-2 p-4">
      <ColorModeSwitcher />
      <LanguageSwitcher />
    </header>

    <main class="mx-auto flex w-full max-w-300 grow flex-col justify-center px-4 py-8">
      <NuxtPage />
    </main>
  </div>
</template>

<script setup lang="ts">
// Sets the lang attribute of the page to the current language
useHead(useLocaleHead({ seo: false }))
</script>
