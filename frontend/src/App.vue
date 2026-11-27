<script setup>
import { nextTick, onBeforeUnmount, ref } from 'vue';
import { RouterView, useRouter } from 'vue-router';
import AppHeader from '@/components/layout/AppHeader.vue';
import ToastStack from '@/components/layout/ToastStack.vue';
import ConfirmDialog from '@/components/layout/ConfirmDialog.vue';

const router = useRouter();
const main = ref(null);

function focusMain() {
  main.value?.focus({ preventScroll: true });
}

// After navigating to a different page, move keyboard/screen-reader focus to
// the new content (single-page apps don't do this automatically).
const removeHook = router.afterEach(async (to, from, failure) => {
  if (failure || !from.matched.length || to.path === from.path) return;
  await nextTick();
  focusMain();
});
onBeforeUnmount(removeHook);
</script>

<template>
  <a class="skip-link" href="#main-content" @click.prevent="focusMain">Skip to main content</a>
  <AppHeader />
  <main id="main-content" ref="main" class="container main" tabindex="-1">
    <RouterView />
  </main>
  <footer class="site-footer">
    <div class="container">CIS 3339 · Student Management System · Vue 3 + Express + MongoDB</div>
  </footer>
  <ToastStack />
  <ConfirmDialog />
</template>
