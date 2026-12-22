<template>
  <select
    v-model="selectedLocale"
    name="language"
    :aria-label="t('Language.select')"
    class="h-9 cursor-pointer rounded-md border bg-background px-3 text-sm text-foreground"
  >
    <option v-for="{ code, name } in locales" :key="code" :value="code">{{ name }}</option>
  </select>
</template>

<script setup lang="ts">
const { locale, locales, setLocale, t } = useI18n()

const selectedLocale = computed({
  get: () => locale.value,
  set: (code) => setLocale(code)
})
</script>
