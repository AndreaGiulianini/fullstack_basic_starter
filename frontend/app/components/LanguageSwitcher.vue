<template>
  <div class="relative">
    <select
      v-model="selectedLocale"
      :aria-label="t('Language.select')"
      class="px-3 py-2 border rounded-md bg-background text-foreground appearance-none pr-8 cursor-pointer"
    >
      <option v-for="{ code, name } in locales" :key="code" :value="code">{{ name }}</option>
    </select>

    <!-- Dropdown arrow -->
    <div class="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
      <svg class="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
const { locale, locales, setLocale, t } = useI18n()

const selectedLocale = computed({
  get: () => locale.value,
  set: (code) => setLocale(code)
})
</script>
