<script setup>
defineProps({
  students: { type: Array, required: true },
  caption: { type: String, required: true },
  /** Set of student IDs currently being deleted. */
  busyIds: { type: Set, default: () => new Set() },
});

const emit = defineEmits(['delete']);
</script>

<template>
  <div class="table-wrap">
    <table class="data-table">
      <caption class="visually-hidden">{{ caption }}</caption>
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Student ID</th>
          <th scope="col">Phone</th>
          <th scope="col">ZIP code</th>
          <th scope="col"><span class="visually-hidden">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="student in students" :key="student.studentId">
          <th scope="row" data-label="Name">{{ student.name }}</th>
          <td data-label="Student ID">{{ student.studentId }}</td>
          <td data-label="Phone">{{ student.phone }}</td>
          <td data-label="ZIP code">{{ student.zip }}</td>
          <td class="cell-actions">
            <button
              type="button"
              class="btn btn-danger btn-sm"
              :disabled="busyIds.has(student.studentId)"
              :aria-label="`Delete ${student.name} (ID ${student.studentId})`"
              @click="emit('delete', student)"
            >
              {{ busyIds.has(student.studentId) ? 'Deleting…' : 'Delete' }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
