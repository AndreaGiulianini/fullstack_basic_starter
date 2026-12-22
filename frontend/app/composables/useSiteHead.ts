/**
 * The head that every page has: app.vue sets it, and so does error.vue, which
 * replaces it
 */
export const useSiteHead = () => {
  const { t } = useI18n()

  // Sets the lang attribute of the page to the current language
  useHead(useLocaleHead({ seo: false }))
  useHead({
    titleTemplate: (title) => (title ? `${title} | Fullstack Basic Starter` : 'Fullstack Basic Starter')
  })
  useSeoMeta({ description: () => t('HomePage.subtitle') })
}
