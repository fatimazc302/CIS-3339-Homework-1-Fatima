import { ref } from 'vue';
import { defineStore } from 'pinia';
import { api } from '@/api/client';
import { byStudentName } from '@/utils/format';
import { useCourseStore } from './courses';

/** Enrolling students and the roster of the currently selected course. */
export const useEnrollmentStore = defineStore('enrollments', () => {
  const rosterCourseId = ref('');
  const rosterCourse = ref(null);
  const roster = ref([]); // [{ id, enrolledAt, student }]
  const rosterLoading = ref(false);
  const rosterError = ref('');
  const removingIds = ref(new Set());
  let rosterRequest = 0;

  function clearRoster() {
    rosterRequest++;
    rosterCourseId.value = '';
    rosterCourse.value = null;
    roster.value = [];
    rosterError.value = '';
    rosterLoading.value = false;
  }

  async function loadRoster(courseId) {
    if (!courseId) return clearRoster();

    const requestId = ++rosterRequest;
    rosterCourseId.value = courseId;
    rosterLoading.value = true;
    rosterError.value = '';
    try {
      const data = await api.enrollments.forCourse(courseId);
      if (requestId !== rosterRequest) return; // the user picked another course meanwhile
      rosterCourse.value = data.course;
      roster.value = data.enrollments;
    } catch (error) {
      if (requestId !== rosterRequest) return;
      rosterCourse.value = null;
      roster.value = [];
      rosterError.value = error.message;
    } finally {
      if (requestId === rosterRequest) rosterLoading.value = false;
    }
  }

  /** Enrolls a student. Throws ApiError on failure (e.g. 409 duplicate). */
  async function enroll({ studentId, courseId }) {
    const data = await api.enrollments.create({ studentId, courseId });
    const { enrollment } = data;

    useCourseStore().adjustEnrollmentCount(enrollment.course.courseId, +1);
    if (rosterCourseId.value === enrollment.course.courseId && !rosterLoading.value) {
      roster.value = [...roster.value, enrollment].sort((a, b) => byStudentName(a.student, b.student));
    }
    return data;
  }

  async function unenroll(enrollmentId) {
    removingIds.value.add(enrollmentId);
    try {
      const data = await api.enrollments.remove(enrollmentId);
      roster.value = roster.value.filter((entry) => entry.id !== enrollmentId);
      if (data.enrollment.course) useCourseStore().adjustEnrollmentCount(data.enrollment.course.courseId, -1);
      return data;
    } finally {
      removingIds.value.delete(enrollmentId);
    }
  }

  // Called by the other stores after cascade deletes on the server.
  function removeStudentFromRoster(studentId) {
    roster.value = roster.value.filter((entry) => entry.student.studentId !== studentId);
  }

  function handleCourseDeleted(courseId) {
    if (rosterCourseId.value === courseId) clearRoster();
  }

  return {
    rosterCourseId,
    rosterCourse,
    roster,
    rosterLoading,
    rosterError,
    removingIds,
    loadRoster,
    clearRoster,
    enroll,
    unenroll,
    removeStudentFromRoster,
    handleCourseDeleted,
  };
});
