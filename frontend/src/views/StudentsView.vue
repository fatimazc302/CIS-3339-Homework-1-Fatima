<script setup>
import { onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import AppCard from '@/components/base/AppCard.vue';
import LoadingState from '@/components/base/LoadingState.vue';
import StatusMessage from '@/components/base/StatusMessage.vue';
import EmptyState from '@/components/base/EmptyState.vue';
import StudentForm from '@/components/students/StudentForm.vue';
import StudentSearch from '@/components/students/StudentSearch.vue';
import StudentTable from '@/components/students/StudentTable.vue';
import { useStudentStore } from '@/stores/students';
import { useConfirmStore } from '@/stores/confirm';
import { useNotificationStore } from '@/stores/notifications';
import { pluralize } from '@/utils/format';

const studentStore = useStudentStore();
const confirm = useConfirmStore();
const notifications = useNotificationStore();
const { sortedStudents, count, loading, loaded, loadError, deletingIds } = storeToRefs(studentStore);

onMounted(() => studentStore.fetchStudents());

async function onDelete(student) {
  const ok = await confirm.ask({
    title: 'Delete student?',
    message: `Delete ${student.name} (ID ${student.studentId})? All of their course enrollments will also be removed. This cannot be undone.`,
    confirmLabel: 'Delete student',
    danger: true,
  });
  if (!ok) return;

  try {
    const data = await studentStore.deleteStudent(student.studentId);
    notifications.success(data.message);
  } catch (error) {
    notifications.error(error.message);
    if (error.status === 404) studentStore.fetchStudents(); // already gone: resync
  }
}
</script>

<template>
  <div class="page">
    <header class="page-header">
      <h1>Students</h1>
      <p class="page-lead">Add, find and remove students.</p>
    </header>

    <div class="grid-2">
      <AppCard title="Add a student" description="All fields are required. Student IDs must be unique.">
        <StudentForm />
      </AppCard>

      <AppCard title="Find a student" description="Search by name or exact student ID.">
        <StudentSearch @delete="onDelete" />
      </AppCard>
    </div>

    <AppCard title="All students" :description="loaded ? pluralize(count, 'student') + ' on record' : ''">
      <template #actions>
        <button type="button" class="btn btn-ghost btn-sm" :disabled="loading" @click="studentStore.fetchStudents()">
          Refresh
        </button>
      </template>

      <LoadingState v-if="loading && !loaded" label="Loading students…" />
      <StatusMessage v-else-if="loadError" type="error">
        {{ loadError }}
        <button type="button" class="btn btn-secondary btn-sm status-action" @click="studentStore.fetchStudents()">
          Try again
        </button>
      </StatusMessage>
      <EmptyState v-else-if="!sortedStudents.length" title="No students yet">
        Add your first student with the form above.
      </EmptyState>
      <StudentTable v-else :students="sortedStudents" :busy-ids="deletingIds" caption="All students"
        @delete="onDelete" />
    </AppCard>
  </div>
</template>
