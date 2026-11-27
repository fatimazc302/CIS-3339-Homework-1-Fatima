<script setup>
import { computed, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import AppCard from '@/components/base/AppCard.vue';
import LoadingState from '@/components/base/LoadingState.vue';
import StatusMessage from '@/components/base/StatusMessage.vue';
import { api } from '@/api/client';

const stats = ref(null);
const loading = ref(true);
const error = ref('');

const tiles = computed(() => [
  { key: 'students', label: 'Students', value: stats.value?.students, to: { name: 'students' }, action: 'Manage students' },
  { key: 'courses', label: 'Courses', value: stats.value?.courses, to: { name: 'courses' }, action: 'Manage courses' },
  { key: 'enrollments', label: 'Enrollments', value: stats.value?.enrollments, to: { name: 'enrollments' }, action: 'Manage enrollments' },
]);

async function loadStats() {
  loading.value = true;
  error.value = '';
  try {
    stats.value = await api.stats();
  } catch (e) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
}

onMounted(loadStats);
</script>

<template>
  <div class="page">
    <header class="page-header">
      <h1>Dashboard</h1>
      <p class="page-lead">Add students and courses, enroll students, and view course rosters.</p>
    </header>

    <LoadingState v-if="loading" label="Loading summary…" />
    <StatusMessage v-else-if="error" type="error">
      {{ error }}
      <button type="button" class="btn btn-secondary btn-sm status-action" @click="loadStats">Try again</button>
    </StatusMessage>
    <ul v-else class="stat-grid" aria-label="Summary">
      <li v-for="tile in tiles" :key="tile.key" class="stat-card">
        <p class="stat-value">{{ tile.value }}</p>
        <p class="stat-label">{{ tile.label }}</p>
        <RouterLink :to="tile.to" class="stat-link">{{ tile.action }} →</RouterLink>
      </li>
    </ul>

    <AppCard title="Getting started" description="A typical workflow from an empty database.">
      <ol class="steps">
        <li><RouterLink :to="{ name: 'students' }">Add students</RouterLink> with a name, student ID, phone and ZIP code.</li>
        <li><RouterLink :to="{ name: 'courses' }">Add courses</RouterLink> with a course ID and name.</li>
        <li><RouterLink :to="{ name: 'enrollments' }">Enroll students</RouterLink> in courses and view each course's roster.</li>
      </ol>
    </AppCard>
  </div>
</template>
