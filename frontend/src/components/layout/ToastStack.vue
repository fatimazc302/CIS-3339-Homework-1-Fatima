<script setup>
import { computed } from 'vue';
import { useNotificationStore } from '@/stores/notifications';

const notifications = useNotificationStore();
const successToasts = computed(() => notifications.toasts.filter((toast) => toast.type !== 'error'));
const errorToasts = computed(() => notifications.toasts.filter((toast) => toast.type === 'error'));
</script>

<template>
  <!-- Two live regions: errors are announced immediately, successes politely. -->
  <div class="toast-stack">
    <div role="status" aria-live="polite" class="toast-region">
      <TransitionGroup name="toast">
        <div v-for="toast in successToasts" :key="toast.id" class="toast toast-success">
          <span class="toast-icon" aria-hidden="true">✓</span>
          <p class="toast-message">{{ toast.message }}</p>
          <button type="button" class="toast-close" aria-label="Dismiss notification" @click="notifications.dismiss(toast.id)">
            ×
          </button>
        </div>
      </TransitionGroup>
    </div>
    <div role="alert" class="toast-region">
      <TransitionGroup name="toast">
        <div v-for="toast in errorToasts" :key="toast.id" class="toast toast-error">
          <span class="toast-icon" aria-hidden="true">!</span>
          <p class="toast-message">{{ toast.message }}</p>
          <button type="button" class="toast-close" aria-label="Dismiss notification" @click="notifications.dismiss(toast.id)">
            ×
          </button>
        </div>
      </TransitionGroup>
    </div>
  </div>
</template>
