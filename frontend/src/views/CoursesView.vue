<script setup>
import { onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import AppCard from '@/components/base/AppCard.vue';
import LoadingState from '@/components/base/LoadingState.vue';
import StatusMessage from '@/components/base/StatusMessage.vue';
import EmptyState from '@/components/base/EmptyState.vue';
import CourseForm from '@/components/courses/CourseForm.vue';
import CourseTable from '@/components/courses/CourseTable.vue';
import { useCourseStore } from '@/stores/courses';
import { useConfirmStore } from '@/stores/confirm';
import { useNotificationStore } from '@/stores/notifications';
import { pluralize } from '@/utils/format';

const courseStore = useCourseStore();
const confirm = useConfirmStore();
const notifications = useNotificationStore();
const { sortedCourses, count, loading, loaded, loadError, deletingIds } = storeToRefs(courseStore);

onMounted(() => courseStore.fetchCourses());

async function onDelete(course) {
  const enrolled = course.enrollmentCount ?? 0;
  const ok = await confirm.ask({
    title: 'Delete course?',
    message:
      `Delete ${course.courseId} (${course.name})?` +
      (enrolled ? ` ${pluralize(enrolled, 'enrollment')} in this course will also be removed.` : '') +
      ' This cannot be undone.',
    confirmLabel: 'Delete course',
    danger: true,
  });
  if (!ok) return;

  try {
    const data = await courseStore.deleteCourse(course.courseId);
    notifications.success(data.message);
  } catch (error) {
    notifications.error(error.message);
    if (error.status === 404) courseStore.fetchCourses();
  }
}
</script>

<template>
  <div class="page">
    <header class="page-header">
      <h1>Courses</h1>
      <p class="page-lead">Add courses, see how many students each has, and remove courses.</p>
    </header>

    <AppCard title="Add a course" description="Both fields are required. Course IDs must be unique.">
      <CourseForm />
    </AppCard>

    <AppCard title="All courses" :description="loaded ? pluralize(count, 'course') + ' offered' : ''">
      <template #actions>
        <button type="button" class="btn btn-ghost btn-sm" :disabled="loading" @click="courseStore.fetchCourses()">
          Refresh
        </button>
      </template>

      <LoadingState v-if="loading && !loaded" label="Loading courses…" />
      <StatusMessage v-else-if="loadError" type="error">
        {{ loadError }}
        <button type="button" class="btn btn-secondary btn-sm status-action" @click="courseStore.fetchCourses()">
          Try again
        </button>
      </StatusMessage>
      <EmptyState v-else-if="!sortedCourses.length" title="No courses yet">
        Add your first course with the form above.
      </EmptyState>
      <CourseTable v-else :courses="sortedCourses" :busy-ids="deletingIds" @delete="onDelete" />
    </AppCard>
  </div>
</template>
