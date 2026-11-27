<script setup>
import { computed } from 'vue';

const model = defineModel({ type: String, default: '' });

const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  /** [{ value, label }] */
  options: { type: Array, required: true },
  placeholder: { type: String, default: '— Select —' },
  error: { type: String, default: '' },
  hint: { type: String, default: '' },
  required: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
});

const hintId = computed(() => `${props.id}-hint`);
const errorId = computed(() => `${props.id}-error`);
const describedBy = computed(
  () => [props.hint && hintId.value, props.error && errorId.value].filter(Boolean).join(' ') || undefined,
);
</script>

<template>
  <div class="field" :class="{ 'has-error': error }">
    <label :for="id" class="field-label">
      {{ label }}<span v-if="required" class="required-mark" aria-hidden="true"> *</span>
    </label>
    <select
      :id="id"
      v-model="model"
      class="input select"
      :name="id"
      :disabled="disabled"
      :aria-required="required ? 'true' : undefined"
      :aria-invalid="error ? 'true' : 'false'"
      :aria-describedby="describedBy"
    >
      <option value="" disabled>{{ placeholder }}</option>
      <option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
    </select>
    <p v-if="hint" :id="hintId" class="field-hint">{{ hint }}</p>
    <p v-if="error" :id="errorId" class="field-error">{{ error }}</p>
  </div>
</template>
