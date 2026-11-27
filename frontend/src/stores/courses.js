import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { api } from '@/api/client';
import { useEnrollmentStore } from './enrollments';

/**
 * Courses shared by the Courses view (list, add, delete) and the Enrollments
 * view (course dropdowns, enrollment counts).
 */
export const useCourseStore = defineStore('courses', () => {
  const courses = ref([]);
  const loading = ref(false);
  const loaded = ref(false);
  const loadError = ref('');
  const deletingIds = ref(new Set());
  let fetchRequest = 0;

  const sortedCourses = computed(() =>
    [...courses.value].sort((a, b) => a.courseId.localeCompare(b.courseId)),
  );
  const count = computed(() => courses.value.length);

  function findCourse(courseId) {
    return courses.value.find((course) => course.courseId === courseId) ?? null;
  }

  async function fetchCourses() {
    const requestId = ++fetchRequest;
    loading.value = true;
    loadError.value = '';
    try {
      const result = await api.courses.list();
      if (requestId !== fetchRequest) return;
      courses.value = result;
      loaded.value = true;
    } catch (error) {
      if (requestId === fetchRequest) loadError.value = error.message;
    } finally {
      if (requestId === fetchRequest) loading.value = false;
    }
  }

  /** Adds a course. Throws ApiError (with field errors) on failure. */
  async function addCourse(values) {
    const data = await api.courses.create(values);
    courses.value.push(data.course);
    return data;
  }

  /** Deletes a course; the server also removes all of its enrollments. */
  async function deleteCourse(courseId) {
    deletingIds.value.add(courseId);
    try {
      const data = await api.courses.remove(courseId);
      courses.value = courses.value.filter((course) => course.courseId !== courseId);
      useEnrollmentStore().handleCourseDeleted(courseId);
      return data;
    } finally {
      deletingIds.value.delete(courseId);
    }
  }

  /** Keeps the "students enrolled" count current after enroll/unenroll. */
  function adjustEnrollmentCount(courseId, delta) {
    const course = findCourse(courseId);
    if (course) course.enrollmentCount = Math.max(0, (course.enrollmentCount ?? 0) + delta);
  }

  return {
    courses,
    sortedCourses,
    count,
    loading,
    loaded,
    loadError,
    deletingIds,
    findCourse,
    fetchCourses,
    addCourse,
    deleteCourse,
    adjustEnrollmentCount,
  };
});
