<template>
  <!-- Until the page is ready the browser sends the form by itself: with POST, the password stays out of the address -->
  <form method="post" class="grid gap-5">
    <slot />
  </form>
</template>
