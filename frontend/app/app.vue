<template>
  <div class="flex min-h-screen flex-col">
    <NuxtRouteAnnouncer />
    <AppHeader />

    <main class="mx-auto flex w-full max-w-300 grow flex-col justify-center px-4 py-8">
      <NuxtPage />
    </main>
  </div>
</template>

<script setup lang="ts">
useSiteHead()
</script>
