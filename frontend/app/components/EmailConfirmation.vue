<template>
  <form class="mb-6 grid justify-items-start gap-3 rounded-md border bg-muted p-4 text-sm" @submit.prevent="submit">
    <p>{{ t(hasInvalidLink ? 'Profile.invalidLink' : 'Profile.unconfirmed', { email }) }}</p>
    <FormStatus :error :success />
    <BaseButton :disabled="isSubmitting">{{ t('Profile.resend') }}</BaseButton>
  </form>
</template>

<script setup lang="ts">
const { email } = defineProps<{
  email: string
  /** The visitor comes from a link that is no longer valid */
  hasInvalidLink: boolean
}>()

const { t } = useI18n()
const auth = useAuthStore()

const { submit, isSubmitting, error, success } = useSubmit(() => auth.sendConfirmationLink(email), {
  success: 'Profile.resent'
})
</script>
