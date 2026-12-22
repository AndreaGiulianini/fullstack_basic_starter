<template>
  <select
    v-model="$colorMode.preference"
    name="color-mode"
    :aria-label="t('ColorMode.select')"
    class="cursor-pointer rounded-md border bg-background px-3 py-2 text-foreground"
  >
    <option v-for="mode in ['system', 'light', 'dark']" :key="mode" :value="mode">{{ t(`ColorMode.${mode}`) }}</option>
  </select>
</template>

<script setup lang="ts">
const { t } = useI18n()
</script>
