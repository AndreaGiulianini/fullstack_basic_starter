<template>
  <nav v-if="auth.user" class="flex items-center gap-2">
    <FormStatus :error />
    <BaseButton :as="NuxtLink" to="/profile" variant="ghost">
      <img v-if="auth.user.image" :src="auth.user.image" alt="" class="size-6 rounded-full bg-muted object-cover" />
      <span v-else class="flex size-6 items-center justify-center rounded-full bg-muted text-xs">
        {{ auth.user.name.charAt(0).toUpperCase() }}
      </span>
      <span class="max-w-32 truncate">{{ auth.user.name }}</span>
    </BaseButton>
    <BaseButton variant="outline" @click="logout">{{ t('Header.logout') }}</BaseButton>
  </nav>

  <nav v-else class="flex gap-2">
    <BaseButton :as="NuxtLink" to="/login" variant="ghost">{{ t('Header.login') }}</BaseButton>
    <BaseButton :as="NuxtLink" to="/register">{{ t('Header.register') }}</BaseButton>
  </nav>
</template>

<script setup lang="ts">
import { NuxtLink } from '#components'

const { t } = useI18n()
const auth = useAuthStore()

const { submit: logout, error } = useSubmit(async () => {
  await auth.logout()
  await navigateTo('/')
})
</script>
