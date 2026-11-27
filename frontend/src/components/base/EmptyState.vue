<script setup>
defineProps({
  title: { type: String, required: true },
});
</script>

<template>
  <div class="empty-state">
    <p class="empty-title">{{ title }}</p>
    <div v-if="$slots.default" class="empty-text"><slot /></div>
  </div>
</template>
