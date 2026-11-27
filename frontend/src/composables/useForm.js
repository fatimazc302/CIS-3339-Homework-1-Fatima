import { computed, nextTick, reactive, ref, watch } from 'vue';

/**
 * Shared form logic for every form in the app: reactive values, client-side
 * validation, server-side field errors, a submitting flag and reset.
 *
 * Errors only appear after the first submit attempt, then update live as the
 * user types. Server errors for a form clear as soon as the user edits it.
 */
export function useForm(initialValues, validate) {
  const form = reactive({ ...initialValues });
  const attempted = ref(false);
  const submitting = ref(false);
  const serverErrors = ref({});
  const formError = ref('');

  const clientErrors = computed(() => validate(form));
  const isValid = computed(() => Object.keys(clientErrors.value).length === 0);
  const errors = computed(() => ({
    ...(attempted.value ? clientErrors.value : {}),
    ...serverErrors.value,
  }));

  watch(
    () => ({ ...form }),
    () => {
      serverErrors.value = {};
      formError.value = '';
    },
  );

  function reset(values = {}) {
    Object.assign(form, initialValues, values);
    attempted.value = false;
    serverErrors.value = {};
    formError.value = '';
  }

  /**
   * Validates, then runs `action` with a copy of the values.
   * Resolves to { ok: true, result } or { ok: false } — it never throws.
   */
  async function submit(action) {
    attempted.value = true;
    formError.value = '';
    if (!isValid.value || submitting.value) return { ok: false };

    submitting.value = true;
    try {
      const result = await action({ ...form });
      return { ok: true, result };
    } catch (error) {
      // Set after the current tick so the "form changed" watcher can't wipe them.
      await nextTick();
      serverErrors.value = error.fields ?? {};
      formError.value = error.message ?? 'Something went wrong. Please try again.';
      return { ok: false, error };
    } finally {
      submitting.value = false;
    }
  }

  /** Moves keyboard focus to the first invalid control inside `formElement`. */
  async function focusFirstError(formElement) {
    await nextTick();
    formElement?.querySelector('[aria-invalid="true"]')?.focus();
  }

  return { form, errors, isValid, submitting, formError, submit, reset, focusFirstError };
}
