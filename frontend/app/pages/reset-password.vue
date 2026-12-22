<template>
  <BaseCard :title="t('ResetPassword.title')" class="max-w-sm">
    <BaseForm v-if="token" @submit.prevent="resetPassword">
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
    <FormStatus v-else error="ResetPassword.invalidLink" />

    <template #footer>
      <p>
        <NuxtLink to="/login">{{ t('ForgotPassword.back') }}</NuxtLink>
      </p>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
const { t } = useI18n()
const route = useRoute()
const auth = useAuthStore()

useHead({ title: () => t('ResetPassword.title') })

// The link in the email leads here with a token. When it has expired, there is an error instead
const token = computed(() => route.query.token?.toString())

const form = reactive({ password: '', confirmPassword: '' })
const passwordsDiffer = ref(false)

const { submit, isSubmitting, error, success } = useSubmit(
  () => auth.resetPassword(token.value ?? '', form.password),
  {
    success: 'ResetPassword.changed',
    errors: { INVALID_TOKEN: 'ResetPassword.invalidLink', PASSWORD_TOO_LONG: 'Form.passwordTooLong' }
  }
)

const resetPassword = async () => {
  passwordsDiffer.value = form.password !== form.confirmPassword

  if (!passwordsDiffer.value) {
    await submit()
  }
}
</script>
