import { ref } from 'vue';
import { defineStore } from 'pinia';

const DEFAULTS = { title: 'Are you sure?', message: '', confirmLabel: 'Confirm', danger: false };

/**
 * Promise-based confirmation dialog rendered by <ConfirmDialog />.
 *   if (await confirm.ask({ title, message })) { ... }
 */
export const useConfirmStore = defineStore('confirm', () => {
  const isOpen = ref(false);
  const options = ref({ ...DEFAULTS });
  let resolvePending = null;

  function ask(opts = {}) {
    resolvePending?.(false); // a new question cancels any unanswered one
    options.value = { ...DEFAULTS, ...opts };
    isOpen.value = true;
    return new Promise((resolve) => {
      resolvePending = resolve;
    });
  }

  function answer(result) {
    isOpen.value = false;
    const resolve = resolvePending;
    resolvePending = null;
    resolve?.(result);
  }

  return { isOpen, options, ask, answer };
});
