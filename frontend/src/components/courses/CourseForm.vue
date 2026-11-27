<script setup>
import { ref } from 'vue';
import TextField from '@/components/base/TextField.vue';
import StatusMessage from '@/components/base/StatusMessage.vue';
import { useForm } from '@/composables/useForm';
import { normalizeCourseId, validateCourse } from '@/utils/validators';
import { useCourseStore } from '@/stores/courses';
import { useNotificationStore } from '@/stores/notifications';

const courseStore = useCourseStore();
const notifications = useNotificationStore();
const formElement = ref(null);

const { form, errors, submitting, formError, submit, reset, focusFirstError } = useForm(
  { courseId: '', name: '' },
  validateCourse,
);

async function onSubmit() {
  const outcome = await submit((values) =>
    courseStore.addCourse({ courseId: normalizeCourseId(values.courseId), name: values.name.trim() }),
  );
  if (outcome.ok) {
    notifications.success(outcome.result.message);
    reset();
    formElement.value?.querySelector('input')?.focus();
  } else {
    focusFirstError(formElement.value);
  }
}
</script>

<template>
  <form ref="formElement" class="form" novalidate :aria-busy="submitting" @submit.prevent="onSubmit">
    <div class="form-grid">
      <TextField id="course-id" v-model="form.courseId" label="Course ID" hint="e.g. CIS 3339"
        :error="errors.courseId" required :maxlength="20" />
      <TextField id="course-name" v-model="form.name" label="Course name"
        hint="e.g. Enterprise Applications Development" :error="errors.name" required :maxlength="150" />
    </div>

    <StatusMessage v-if="formError" type="error">{{ formError }}</StatusMessage>

    <div class="form-actions">
      <button type="submit" class="btn btn-primary" :disabled="submitting">
        {{ submitting ? 'Adding…' : 'Add course' }}
      </button>
      <button type="button" class="btn btn-ghost" :disabled="submitting" @click="reset()">Clear</button>
    </div>
  </form>
</template>
