<script setup>
import { ref } from 'vue';
import TextField from '@/components/base/TextField.vue';
import StatusMessage from '@/components/base/StatusMessage.vue';
import { useForm } from '@/composables/useForm';
import { validateStudent } from '@/utils/validators';
import { useStudentStore } from '@/stores/students';
import { useNotificationStore } from '@/stores/notifications';

const studentStore = useStudentStore();
const notifications = useNotificationStore();
const formElement = ref(null);

const { form, errors, submitting, formError, submit, reset, focusFirstError } = useForm(
  { name: '', studentId: '', phone: '', zip: '' },
  validateStudent,
);

async function onSubmit() {
  const outcome = await submit((values) => studentStore.addStudent(values));
  if (outcome.ok) {
    notifications.success(outcome.result.message);
    reset();
    formElement.value?.querySelector('input')?.focus();
  } else {
    focusFirstError(formElement.value);
  }
}
</script>

<template>
  <form ref="formElement" class="form" novalidate :aria-busy="submitting" @submit.prevent="onSubmit">
    <div class="form-grid">
      <TextField id="student-name" v-model="form.name" label="Full name" :error="errors.name" required
        autocomplete="name" :maxlength="100" />
      <TextField id="student-id" v-model="form.studentId" label="Student ID" hint="Digits only, e.g. 1001"
        :error="errors.studentId" required inputmode="numeric" :maxlength="10" />
      <TextField id="student-phone" v-model="form.phone" type="tel" label="Phone number" hint="e.g. 555-1234"
        :error="errors.phone" required autocomplete="tel" :maxlength="25" />
      <TextField id="student-zip" v-model="form.zip" label="ZIP code" hint="5 digits, e.g. 77001"
        :error="errors.zip" required inputmode="numeric" autocomplete="postal-code" :maxlength="10" />
    </div>

    <StatusMessage v-if="formError" type="error">{{ formError }}</StatusMessage>

    <div class="form-actions">
      <button type="submit" class="btn btn-primary" :disabled="submitting">
        {{ submitting ? 'Adding…' : 'Add student' }}
      </button>
      <button type="button" class="btn btn-ghost" :disabled="submitting" @click="reset()">Clear</button>
    </div>
  </form>
</template>
