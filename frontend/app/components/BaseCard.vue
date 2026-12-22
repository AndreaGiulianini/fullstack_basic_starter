<template>
  <section class="mx-auto w-full rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
    <h1 class="text-lg font-semibold">{{ title }}</h1>
    <p v-if="description" class="mt-1 text-sm text-muted-foreground">{{ description }}</p>

    <div class="mt-6">
      <slot />
    </div>

    <footer v-if="$slots.footer" class="mt-6 grid gap-2 text-sm [&_a]:underline [&_a]:underline-offset-4">
      <slot name="footer" />
    </footer>
  </section>
</template>

<script setup lang="ts">
defineProps<{ title: string; description?: string }>()
</script>
