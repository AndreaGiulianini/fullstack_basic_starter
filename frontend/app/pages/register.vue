<template>
  <BaseCard :title="t('Register.title')" class="max-w-sm">
    <BaseForm @submit.prevent="register">
      <BaseField
        v-model="form.name"
        :label="t('Form.name')"
        name="name"
        autocomplete="name"
        pattern=".*\S.*"
        maxlength="100"
        required
      />
      <BaseField
        v-model="form.email"
        :label="t('Form.email')"
        name="email"
        type="email"
        autocomplete="email"
        required
      />
      <BaseField
        v-model="form.password"
        :label="t('Form.password')"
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
      <FormStatus :error />
      <BaseButton :disabled="isSubmitting">{{ t('Register.submit') }}</BaseButton>
    </BaseForm>

    <template #footer>
      <p>
        {{ t('Register.hasAccount') }} <NuxtLink to="/login">{{ t('Header.login') }}</NuxtLink>
      </p>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'guest' })

const { t } = useI18n()
const auth = useAuthStore()

useHead({ title: () => t('Register.title') })

const form = reactive({ name: '', email: '', password: '', confirmPassword: '' })
const passwordsDiffer = ref(false)

const { submit, isSubmitting, error } = useSubmit(
  async () => {
    // The new account is already signed in
    await auth.register(form)
    await navigateTo('/')
  },
  {
    errors: {
      USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'Register.emailTaken',
      PASSWORD_TOO_LONG: 'Form.passwordTooLong'
    }
  }
)

const register = async () => {
  passwordsDiffer.value = form.password !== form.confirmPassword

  if (!passwordsDiffer.value) {
    await submit()
  }
}
</script>
