import { ref } from 'vue';
import { defineStore } from 'pinia';

/** Toast notifications shown by <ToastStack /> from anywhere in the app. */
export const useNotificationStore = defineStore('notifications', () => {
  const toasts = ref([]);
  let nextId = 1;

  function dismiss(id) {
    toasts.value = toasts.value.filter((toast) => toast.id !== id);
  }

  function notify(message, type = 'success', timeoutMs = 4500) {
    const id = nextId++;
    toasts.value.push({ id, message, type });
    if (timeoutMs > 0) setTimeout(() => dismiss(id), timeoutMs);
    return id;
  }

  const success = (message) => notify(message, 'success');
  const error = (message) => notify(message, 'error', 8000);

  return { toasts, notify, success, error, dismiss };
});
