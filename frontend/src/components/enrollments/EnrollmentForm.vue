<script setup>
import { computed, ref } from 'vue';
import SelectField from '@/components/base/SelectField.vue';
import StatusMessage from '@/components/base/StatusMessage.vue';
import { useForm } from '@/composables/useForm';
import { validateEnrollment } from '@/utils/validators';
import { useStudentStore } from '@/stores/students';
import { useCourseStore } from '@/stores/courses';
import { useEnrollmentStore } from '@/stores/enrollments';
import { useNotificationStore } from '@/stores/notifications';

const emit = defineEmits(['enrolled']);

const studentStore = useStudentStore();
const courseStore = useCourseStore();
const enrollmentStore = useEnrollmentStore();
const notifications = useNotificationStore();
const formElement = ref(null);

// Options come from the backend via the Pinia stores — nothing is hard-coded.
const studentOptions = computed(() =>
  studentStore.sortedStudents.map((s) => ({ value: s.studentId, label: `${s.name} (${s.studentId})` })),
);
const courseOptions = computed(() =>
  courseStore.sortedCourses.map((c) => ({ value: c.courseId, label: `${c.courseId} — ${c.name}` })),
);

const { form, errors, submitting, formError, submit, reset, focusFirstError } = useForm(
  { studentId: '', courseId: '' },
  validateEnrollment,
);

async function onSubmit() {
  const outcome = await submit((values) => enrollmentStore.enroll(values));
  if (outcome.ok) {
    const courseId = outcome.result.enrollment.course.courseId;
    notifications.success(outcome.result.message);
    // Keep the course selected so several students can be enrolled quickly.
    reset({ courseId });
    emit('enrolled', courseId);
    formElement.value?.querySelector('select')?.focus();
  } else {
    focusFirstError(formElement.value);
  }
}
</script>

<template>
  <form ref="formElement" class="form" novalidate :aria-busy="submitting" @submit.prevent="onSubmit">
    <div class="form-grid">
      <SelectField id="enroll-student" v-model="form.studentId" label="Student" placeholder="— Select a student —"
        :options="studentOptions" :error="errors.studentId" required :disabled="studentStore.loading" />
      <SelectField id="enroll-course" v-model="form.courseId" label="Course" placeholder="— Select a course —"
        :options="courseOptions" :error="errors.courseId" required :disabled="courseStore.loading" />
    </div>

    <StatusMessage v-if="formError" type="error">{{ formError }}</StatusMessage>

    <div class="form-actions">
      <button type="submit" class="btn btn-primary" :disabled="submitting">
        {{ submitting ? 'Enrolling…' : 'Enroll student' }}
      </button>
    </div>
  </form>
</template>
