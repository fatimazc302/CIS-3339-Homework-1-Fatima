import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { api } from '@/api/client';
import { byStudentName } from '@/utils/format';
import { useCourseStore } from './courses';
import { useEnrollmentStore } from './enrollments';

/**
 * Students shared by the Students view (list, search, add, delete) and the
 * Enrollments view (student dropdown, roster updates after a delete).
 */
export const useStudentStore = defineStore('students', () => {
  // ----- full list -----
  const students = ref([]);
  const loading = ref(false);
  const loaded = ref(false);
  const loadError = ref('');

  // ----- search -----
  const searchTerm = ref('');
  const lastQuery = ref('');
  const searchResults = ref([]);
  const searchStatus = ref('idle'); // 'idle' | 'loading' | 'done' | 'error'
  const searchError = ref('');
  let searchRequest = 0;

  // ----- deletes in progress (to disable buttons) -----
  const deletingIds = ref(new Set());

  const sortedStudents = computed(() => [...students.value].sort(byStudentName));
  const count = computed(() => students.value.length);

  async function fetchStudents() {
    loading.value = true;
    loadError.value = '';
    try {
      students.value = await api.students.list();
      loaded.value = true;
    } catch (error) {
      loadError.value = error.message;
    } finally {
      loading.value = false;
    }
  }

  async function search(term) {
    const query = term.trim();
    const requestId = ++searchRequest;
    lastQuery.value = query;
    searchStatus.value = 'loading';
    searchError.value = '';
    try {
      const results = await api.students.list(query);
      if (requestId !== searchRequest) return; // a newer search already started
      searchResults.value = results;
      searchStatus.value = 'done';
    } catch (error) {
      if (requestId !== searchRequest) return;
      searchError.value = error.message;
      searchStatus.value = 'error';
    }
  }

  function clearSearch() {
    searchRequest++;
    searchTerm.value = '';
    lastQuery.value = '';
    searchResults.value = [];
    searchStatus.value = 'idle';
    searchError.value = '';
  }

  /** Adds a student. Throws ApiError (with field errors) on failure. */
  async function addStudent(values) {
    const data = await api.students.create(values);
    students.value.push(data.student);
    return data;
  }

  /** Deletes a student; the server also removes that student's enrollments. */
  async function deleteStudent(studentId) {
    deletingIds.value.add(studentId);
    try {
      const data = await api.students.remove(studentId);
      students.value = students.value.filter((s) => s.studentId !== studentId);
      searchResults.value = searchResults.value.filter((s) => s.studentId !== studentId);

      // Keep the other stores in step with the cascade delete.
      useEnrollmentStore().removeStudentFromRoster(studentId);
      if (data.removedEnrollments > 0) useCourseStore().fetchCourses();
      return data;
    } finally {
      deletingIds.value.delete(studentId);
    }
  }

  return {
    students,
    sortedStudents,
    count,
    loading,
    loaded,
    loadError,
    searchTerm,
    lastQuery,
    searchResults,
    searchStatus,
    searchError,
    deletingIds,
    fetchStudents,
    search,
    clearSearch,
    addStudent,
    deleteStudent,
  };
});
