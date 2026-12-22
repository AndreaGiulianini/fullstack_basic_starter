<template>
  <BaseCard :title="t('Profile.title')" class="max-w-lg">
    <EmailConfirmation
      v-if="auth.user && !auth.user.email_verified_at"
      :email="auth.user.email"
      :has-invalid-link="Boolean(route.query.error)"
    />

    <BaseForm @submit.prevent="submit">
      <BaseField
        v-model="form.name"
        :label="t('Form.name')"
        name="name"
        autocomplete="name"
        pattern=".*\S.*"
        maxlength="255"
        required
      />
      <BaseField
        v-model="form.image"
        :label="t('Profile.image')"
        name="image"
        type="url"
        pattern="https?://.+"
        maxlength="2048"
        placeholder="https://"
      />
      <FormStatus :error :success />
      <BaseButton :disabled="isSubmitting">{{ t('Profile.submit') }}</BaseButton>
    </BaseForm>
  </BaseCard>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const { t } = useI18n()
const route = useRoute()
const auth = useAuthStore()

useHead({ title: () => t('Profile.title') })

const form = reactive({ name: auth.user?.name ?? '', image: auth.user?.image ?? '' })

const { submit, isSubmitting, error, success } = useSubmit(() => auth.updateProfile(form), {
  success: 'Profile.saved'
})
</script>
