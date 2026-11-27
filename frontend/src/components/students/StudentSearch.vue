<script setup>
import { computed, ref } from 'vue';
import { storeToRefs } from 'pinia';
import TextField from '@/components/base/TextField.vue';
import StatusMessage from '@/components/base/StatusMessage.vue';
import LoadingState from '@/components/base/LoadingState.vue';
import EmptyState from '@/components/base/EmptyState.vue';
import StudentTable from './StudentTable.vue';
import { useStudentStore } from '@/stores/students';
import { pluralize } from '@/utils/format';
import { validateSearch } from '@/utils/validators';

const emit = defineEmits(['delete']);

const studentStore = useStudentStore();
// The search term and results live in the store, so they survive navigation
// and stay correct when a student is deleted elsewhere.
const { searchTerm, lastQuery, searchResults, searchStatus, searchError, deletingIds } = storeToRefs(studentStore);

const attempted = ref(false);
const termError = computed(() => (attempted.value ? (validateSearch({ term: searchTerm.value }).term ?? '') : ''));
function onSearch(event) {
  attempted.value = true;
  if (termError.value) {
    event.target.querySelector('input')?.focus();
    return;
  }
  studentStore.search(searchTerm.value);
}

function onClear(event) {
  attempted.value = false;
  studentStore.clearSearch();
  event.currentTarget.form?.querySelector('input')?.focus();
}
</script>

<template>
  <div>
    <form role="search" class="form search-form" novalidate @submit.prevent="onSearch">
      <TextField id="student-search" v-model="searchTerm" label="Name or student ID" :error="termError"
        hint="Partial names work, e.g. “Jo” finds John." autocomplete="off" />
      <div class="form-actions">
        <button type="submit" class="btn btn-primary" :disabled="searchStatus === 'loading'">Search</button>
        <button type="button" class="btn btn-ghost" @click="onClear">Clear</button>
      </div>
    </form>

    <div class="search-results">
      <LoadingState v-if="searchStatus === 'loading'" label="Searching…" />
      <StatusMessage v-else-if="searchStatus === 'error'" type="error">{{ searchError }}</StatusMessage>
      <template v-else-if="searchStatus === 'done'">
        <p class="result-count" role="status">
          {{ pluralize(searchResults.length, 'match', 'matches') }} for “{{ lastQuery }}”
        </p>
        <EmptyState v-if="!searchResults.length" title="No matching students">
          Check the spelling, or add the student with the form.
        </EmptyState>
        <StudentTable v-else :students="searchResults" :busy-ids="deletingIds"
          :caption="`Search results for ${lastQuery}`" @delete="emit('delete', $event)" />
      </template>
    </div>
  </div>
</template>
