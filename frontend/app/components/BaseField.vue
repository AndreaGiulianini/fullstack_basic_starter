<template>
  <div class="grid gap-2">
    <label :for="id" class="text-sm font-medium">{{ label }}</label>
    <input
      :id="id"
      v-model="model"
      class="h-9 w-full rounded-md border border-input bg-background px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive md:text-sm"
      :aria-invalid="Boolean(error)"
      :aria-describedby="error ? `${id}-error` : undefined"
      v-bind="$attrs"
    />
    <p v-if="error" :id="`${id}-error`" class="text-sm text-destructive" role="alert">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
// The other attributes of the component go to the input
defineOptions({ inheritAttrs: false })

defineProps<{ label: string; error?: string }>()
const model = defineModel<string>({ required: true })

const id = useId()
</script>
