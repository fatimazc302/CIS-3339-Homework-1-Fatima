<script setup>
import { RouterLink } from 'vue-router';

defineProps({
  courses: { type: Array, required: true },
  /** Set of course IDs currently being deleted. */
  busyIds: { type: Set, default: () => new Set() },
});

const emit = defineEmits(['delete']);
</script>

<template>
  <div class="table-wrap">
    <table class="data-table">
      <caption class="visually-hidden">All courses</caption>
      <thead>
        <tr>
          <th scope="col">Course ID</th>
          <th scope="col">Course name</th>
          <th scope="col" class="num">Students</th>
          <th scope="col"><span class="visually-hidden">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="course in courses" :key="course.courseId">
          <th scope="row" data-label="Course ID"><span class="badge">{{ course.courseId }}</span></th>
          <td data-label="Course name">{{ course.name }}</td>
          <td data-label="Students" class="num">{{ course.enrollmentCount ?? 0 }}</td>
          <td class="cell-actions">
            <RouterLink
              class="btn btn-secondary btn-sm"
              :to="{ name: 'enrollments', query: { course: course.courseId } }"
              :aria-label="`View roster for ${course.courseId}`"
            >
              Roster
            </RouterLink>
            <button
              type="button"
              class="btn btn-danger btn-sm"
              :disabled="busyIds.has(course.courseId)"
              :aria-label="`Delete course ${course.courseId}`"
              @click="emit('delete', course)"
            >
              {{ busyIds.has(course.courseId) ? 'Deleting…' : 'Delete' }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
