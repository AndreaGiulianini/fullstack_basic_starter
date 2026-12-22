<template>
  <div class="flex items-center justify-center gap-2">
    <Button :aria-label="t('Counter.decrement')" @click="counter.decrement()">-</Button>

    <span class="text-2xl font-bold">{{ counter.count }}</span>

    <Button :aria-label="t('Counter.increment')" @click="counter.increment()">+</Button>
  </div>

  <div class="flex flex-wrap items-center justify-center gap-2 mt-4">
    <input
      v-model.number="incrementAmount"
      class="w-20 px-2 py-1 border rounded text-center"
      :aria-label="t('Counter.count')"
      type="number"
    />
    <Button @click="counter.incrementByAmount(incrementAmount || 0)">
      {{ t('Counter.increment') }}
    </Button>
    <Button @click="counter.incrementAsync(incrementAmount || 0)">
      {{ t('Counter.incrementAsync') }}
    </Button>
    <Button @click="counter.reset()">
      {{ t('Counter.reset') }}
    </Button>
  </div>

  <div class="mt-4 text-center text-sm text-muted-foreground">
    {{ t('Counter.status') }}: {{ counter.status }}
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()
const counter = useCounterStore()
// v-model.number sets it to '' when the field is empty
const incrementAmount = ref(2)
</script>
