<template>
  <BaseCard :title="t('ForgotPassword.title')" :description="t('ForgotPassword.description')" class="max-w-sm">
    <BaseForm @submit.prevent="submit">
      <BaseField v-model="email" :label="t('Form.email')" name="email" type="email" autocomplete="email" required />
      <FormStatus :error :success />
      <BaseButton :disabled="isSubmitting">{{ t('ForgotPassword.submit') }}</BaseButton>
    </BaseForm>

    <template #footer>
      <p>
        <NuxtLink to="/login">{{ t('ForgotPassword.back') }}</NuxtLink>
      </p>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'guest' })

const { t } = useI18n()
const auth = useAuthStore()

useHead({ title: () => t('ForgotPassword.title') })

const email = ref('')

const { submit, isSubmitting, error, success } = useSubmit(() => auth.sendResetLink(email.value), {
  success: 'ForgotPassword.sent'
})
</script>
