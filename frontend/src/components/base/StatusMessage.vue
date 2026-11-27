<script setup>
defineProps({
  type: { type: String, default: 'info', validator: (v) => ['info', 'success', 'error'].includes(v) },
});
</script>

<template>
  <div class="status" :class="`status-${type}`" :role="type === 'error' ? 'alert' : 'status'">
    <span class="status-icon" aria-hidden="true">{{ type === 'error' ? '!' : type === 'success' ? '✓' : 'i' }}</span>
    <div class="status-text"><slot /></div>
  </div>
</template>
