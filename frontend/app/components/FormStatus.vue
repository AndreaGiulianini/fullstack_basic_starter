<template>
  <p v-if="error" class="text-sm text-destructive" role="alert">{{ t(error) }}</p>
  <!-- Always in the page: the screen readers announce what changes in it -->
  <p class="text-sm empty:sr-only" role="status">{{ success && t(success) }}</p>
</template>

<script setup lang="ts">
// The keys of the messages, from useSubmit
defineProps<{ error?: string; success?: string }>()

const { t } = useI18n()
</script>
