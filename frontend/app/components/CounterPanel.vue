<template>
  <div class="flex items-center justify-center gap-2">
    <BaseButton :aria-label="t('Counter.decrement')" @click="counter.decrement()">-</BaseButton>

    <span class="text-2xl font-bold" data-testid="count">{{ counter.count }}</span>

    <BaseButton :aria-label="t('Counter.increment')" @click="counter.increment()">+</BaseButton>
  </div>

  <div class="mt-4 flex flex-wrap items-center justify-center gap-2">
    <input
      v-model.number="incrementAmount"
      name="amount"
      class="w-20 rounded border px-2 py-1 text-center"
      :aria-label="t('Counter.amount')"
      type="number"
      min="0"
    />
    <BaseButton @click="counter.incrementByAmount(incrementAmount || 0)">
      {{ t('Counter.increment') }}
    </BaseButton>
    <BaseButton :disabled="counter.isLoading" @click="counter.incrementAsync(incrementAmount || 0)">
      {{ t('Counter.incrementAsync') }}
    </BaseButton>
    <BaseButton @click="counter.$reset()">
      {{ t('Counter.reset') }}
    </BaseButton>
  </div>

  <p class="mt-4 text-sm text-muted-foreground" role="status">
    {{ t('Counter.status') }}: {{ t(`Counter.${counter.status}`) }}
  </p>
</template>

<script setup lang="ts">
const { t } = useI18n()
const counter = useCounterStore()
// v-model.number sets it to '' when the field is empty
const incrementAmount = ref(2)
</script>
