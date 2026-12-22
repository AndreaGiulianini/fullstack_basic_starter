<template>
  <BaseCard :title="t('ResetPassword.title')" class="max-w-sm">
    <BaseForm @submit.prevent="resetPassword">
      <BaseField
        v-model="form.password"
        :label="t('ResetPassword.newPassword')"
        name="password"
        type="password"
        autocomplete="new-password"
        minlength="8"
        required
      />
      <BaseField
        v-model="form.confirmPassword"
        :label="t('Form.confirmPassword')"
        :error="passwordsDiffer ? t('Form.passwordMismatch') : ''"
        name="confirm-password"
        type="password"
        autocomplete="new-password"
        required
      />
      <FormStatus :error :success />
      <BaseButton :disabled="isSubmitting">{{ t('ResetPassword.submit') }}</BaseButton>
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

useHead({ title: () => t('ResetPassword.title') })

// The link in the email leads here
const { token, email } = useRoute().query

const form = reactive({ password: '', confirmPassword: '' })
const passwordsDiffer = ref(false)

const { submit, isSubmitting, error, success } = useSubmit(
  () => auth.resetPassword({ token: String(token), email: String(email), password: form.password }),
  { success: 'ResetPassword.changed', errors: { email: 'ResetPassword.invalidLink', password: 'Form.weakPassword' } }
)

const resetPassword = async () => {
  passwordsDiffer.value = form.password !== form.confirmPassword

  if (!passwordsDiffer.value) {
    await submit()
  }
}
</script>
