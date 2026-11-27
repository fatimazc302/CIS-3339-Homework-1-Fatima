<script setup>
import { computed } from 'vue';
import { storeToRefs } from 'pinia';
import SelectField from '@/components/base/SelectField.vue';
import StatusMessage from '@/components/base/StatusMessage.vue';
import LoadingState from '@/components/base/LoadingState.vue';
import EmptyState from '@/components/base/EmptyState.vue';
import { useCourseStore } from '@/stores/courses';
import { useEnrollmentStore } from '@/stores/enrollments';
import { useConfirmStore } from '@/stores/confirm';
import { useNotificationStore } from '@/stores/notifications';
import { formatDate, pluralize } from '@/utils/format';

// The selected course is owned by the parent view (it is kept in the URL).
const selectedCourseId = defineModel({ type: String, default: '' });

const courseStore = useCourseStore();
const enrollmentStore = useEnrollmentStore();
const confirm = useConfirmStore();
const notifications = useNotificationStore();
const { roster, rosterCourse, rosterLoading, rosterError, removingIds } = storeToRefs(enrollmentStore);

const courseOptions = computed(() =>
  courseStore.sortedCourses.map((c) => ({ value: c.courseId, label: `${c.courseId} — ${c.name}` })),
);

async function onUnenroll(entry) {
  const course = rosterCourse.value?.courseId ?? selectedCourseId.value;
  const ok = await confirm.ask({
    title: 'Remove from course?',
    message: `Remove ${entry.student.name} (ID ${entry.student.studentId}) from ${course}? The student record is kept.`,
    confirmLabel: 'Remove',
    danger: true,
  });
  if (!ok) return;

  try {
    const data = await enrollmentStore.unenroll(entry.id);
    notifications.success(data.message);
  } catch (error) {
    notifications.error(error.message);
    if (error.status === 404) enrollmentStore.loadRoster(selectedCourseId.value);
  }
}
</script>

<template>
  <div>
    <div class="form">
      <SelectField id="roster-course" v-model="selectedCourseId" label="Course" placeholder="— Select a course —"
        :options="courseOptions" :disabled="courseStore.loading && !courseStore.loaded" />
    </div>

    <div class="roster">
      <StatusMessage v-if="!selectedCourseId" type="info">Choose a course to see the students enrolled in it.</StatusMessage>
      <LoadingState v-else-if="rosterLoading" label="Loading roster…" />
      <StatusMessage v-else-if="rosterError" type="error">{{ rosterError }}</StatusMessage>
      <template v-else-if="rosterCourse">
        <p class="result-count" role="status">
          <strong>{{ rosterCourse.courseId }}</strong> · {{ rosterCourse.name }} —
          {{ pluralize(roster.length, 'student') }} enrolled
        </p>
        <EmptyState v-if="!roster.length" title="No students enrolled yet">
          Use the enrollment form to add students to {{ rosterCourse.courseId }}.
        </EmptyState>
        <div v-else class="table-wrap">
          <table class="data-table">
            <caption class="visually-hidden">Students enrolled in {{ rosterCourse.courseId }}</caption>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Student ID</th>
                <th scope="col">Phone</th>
                <th scope="col">ZIP code</th>
                <th scope="col">Enrolled</th>
                <th scope="col"><span class="visually-hidden">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="entry in roster" :key="entry.id">
                <th scope="row" data-label="Name">{{ entry.student.name }}</th>
                <td data-label="Student ID">{{ entry.student.studentId }}</td>
                <td data-label="Phone">{{ entry.student.phone }}</td>
                <td data-label="ZIP code">{{ entry.student.zip }}</td>
                <td data-label="Enrolled">{{ formatDate(entry.enrolledAt) }}</td>
                <td class="cell-actions">
                  <button
                    type="button"
                    class="btn btn-secondary btn-sm"
                    :disabled="removingIds.has(entry.id)"
                    :aria-label="`Remove ${entry.student.name} from ${rosterCourse.courseId}`"
                    @click="onUnenroll(entry)"
                  >
                    {{ removingIds.has(entry.id) ? 'Removing…' : 'Remove' }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
    </div>
  </div>
</template>
