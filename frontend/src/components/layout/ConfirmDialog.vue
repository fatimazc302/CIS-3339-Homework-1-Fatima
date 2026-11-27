<script setup>
import { nextTick, ref, watch } from 'vue';
import { useConfirmStore } from '@/stores/confirm';

const confirm = useConfirmStore();
const dialog = ref(null);
const cancelButton = ref(null);
let returnFocusTo = null;

// The native <dialog> gives us a focus trap, Escape-to-close and a backdrop.
watch(
  () => confirm.isOpen,
  async (open) => {
    const el = dialog.value;
    if (!el) return;
    if (open && !el.open) {
      returnFocusTo = document.activeElement;
      el.showModal();
      await nextTick();
      cancelButton.value?.focus(); // safest default for destructive actions
    } else if (!open && el.open) {
      el.close();
    }
  },
);

function onClose() {
  if (confirm.isOpen) confirm.answer(false); // closed with Escape
  if (returnFocusTo?.isConnected) returnFocusTo.focus();
  returnFocusTo = null;
}

function onBackdropClick(event) {
  if (event.target === dialog.value) confirm.answer(false);
}
</script>

<template>
  <dialog
    ref="dialog"
    class="dialog"
    aria-labelledby="confirm-title"
    aria-describedby="confirm-message"
    @close="onClose"
    @click="onBackdropClick"
  >
    <div class="dialog-body">
      <h2 id="confirm-title" class="dialog-title">{{ confirm.options.title }}</h2>
      <p id="confirm-message" class="dialog-message">{{ confirm.options.message }}</p>
      <div class="dialog-actions">
        <button ref="cancelButton" type="button" class="btn btn-secondary" @click="confirm.answer(false)">
          Cancel
        </button>
        <button
          type="button"
          class="btn"
          :class="confirm.options.danger ? 'btn-danger' : 'btn-primary'"
          @click="confirm.answer(true)"
        >
          {{ confirm.options.confirmLabel }}
        </button>
      </div>
    </div>
  </dialog>
</template>
