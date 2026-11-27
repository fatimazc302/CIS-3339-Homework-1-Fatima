<script setup>
import { computed, onMounted, watch } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import AppCard from '@/components/base/AppCard.vue';
import LoadingState from '@/components/base/LoadingState.vue';
import StatusMessage from '@/components/base/StatusMessage.vue';
import EmptyState from '@/components/base/EmptyState.vue';
import EnrollmentForm from '@/components/enrollments/EnrollmentForm.vue';
import CourseRoster from '@/components/enrollments/CourseRoster.vue';
import { useStudentStore } from '@/stores/students';
import { useCourseStore } from '@/stores/courses';
import { useEnrollmentStore } from '@/stores/enrollments';

const route = useRoute();
const router = useRouter();
const studentStore = useStudentStore();
const courseStore = useCourseStore();
const enrollmentStore = useEnrollmentStore();

// The roster's course lives in the URL (?course=CIS%203339), so the page can
// be refreshed or linked to (the Courses page's "Roster" buttons use this).
const rosterCourseId = computed({
  get: () => (typeof route.query.course === 'string' ? route.query.course : ''),
  set: (courseId) => router.replace({ query: { ...route.query, course: courseId || undefined } }),
});

watch(rosterCourseId, (courseId) => enrollmentStore.loadRoster(courseId), { immediate: true });

const initialLoading = computed(
  () => (studentStore.loading && !studentStore.loaded) || (courseStore.loading && !courseStore.loaded),
);
const loadError = computed(() => studentStore.loadError || courseStore.loadError);
const missingStudents = computed(() => studentStore.loaded && studentStore.count === 0);
const missingCourses = computed(() => courseStore.loaded && courseStore.count === 0);

function loadOptions() {
  return Promise.all([studentStore.fetchStudents(), courseStore.fetchCourses()]);
}

onMounted(loadOptions);

function onEnrolled(courseId) {
  // Show the roster the student was just added to.
  if (rosterCourseId.value !== courseId) rosterCourseId.value = courseId;
}
</script>

<template>
  <div class="page">
    <header class="page-header">
      <h1>Enrollments</h1>
      <p class="page-lead">Enroll students in courses and view who is enrolled in each course.</p>
    </header>

    <div class="grid-2 grid-enrollments">
      <AppCard title="Enroll a student" description="Pick an existing student and course.">
        <LoadingState v-if="initialLoading" label="Loading students and courses…" />
        <StatusMessage v-else-if="loadError" type="error">
          {{ loadError }}
          <button type="button" class="btn btn-secondary btn-sm status-action" @click="loadOptions">Try again</button>
        </StatusMessage>
        <EmptyState v-else-if="missingStudents || missingCourses" title="Nothing to enroll yet">
          <p v-if="missingStudents">
            There are no students. <RouterLink :to="{ name: 'students' }">Add a student</RouterLink> first.
          </p>
          <p v-if="missingCourses">
            There are no courses. <RouterLink :to="{ name: 'courses' }">Add a course</RouterLink> first.
          </p>
        </EmptyState>
        <EnrollmentForm v-else @enrolled="onEnrolled" />
      </AppCard>

      <AppCard title="Course roster" description="Students enrolled in the selected course.">
        <CourseRoster v-model="rosterCourseId" />
      </AppCard>
    </div>
  </div>
</template>
