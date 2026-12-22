<template>
  <BaseCard :title="t('Login.title')" class="max-w-sm">
    <BaseForm @submit.prevent="submit">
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
        autocomplete="current-password"
        required
      />
      <label class="flex items-center gap-2 text-sm font-medium">
        <input v-model="form.rememberMe" name="remember" type="checkbox" class="size-4 accent-primary" />
        {{ t('Login.rememberMe') }}
      </label>
      <FormStatus :error />
      <BaseButton :disabled="isSubmitting">{{ t('Login.submit') }}</BaseButton>
    </BaseForm>

    <template #footer>
      <p>
        <NuxtLink to="/forgot-password">{{ t('Login.forgotPassword') }}</NuxtLink>
      </p>
      <p>
        {{ t('Login.noAccount') }} <NuxtLink to="/register">{{ t('Header.register') }}</NuxtLink>
      </p>
    </template>
  </BaseCard>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'guest' })

const { t } = useI18n()
const route = useRoute()
const auth = useAuthStore()

useHead({ title: () => t('Login.title') })

const form = reactive({ email: '', password: '', rememberMe: false })

const { submit, isSubmitting, error } = useSubmit(
  async () => {
    await auth.login(form)
    // The link in the confirmation email is an address of the API, which the router does not know
    const page = internalPage(route.query.redirect)
    await navigateTo(page, { external: page.startsWith('/api/') })
  },
  { errors: { email: 'Login.wrongCredentials' } }
)
</script>
