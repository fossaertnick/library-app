<script setup lang="ts">
import { reactive, ref } from 'vue';
import { ordersApi } from '../../api/purchasing';
import BaseDialog from '../../components/BaseDialog.vue';
import BookPicker from '../../components/BookPicker.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import { useAction } from '../../composables/useAction';
import type { BookListItem } from '../../types/books';
import SupplierSelect from '../suppliers/SupplierSelect.vue';

const emit = defineEmits<{ close: []; saved: [] }>();
const { busy, error, run } = useAction();
const book = ref<BookListItem | null>(null);
const form = reactive({ supplierId: null as number | null, quantity: 1, unitPrice: 15 });

async function save(): Promise<void> {
  const { supplierId } = form;
  const bookId = book.value?.id;
  if (supplierId === null || bookId === undefined) return;
  if (await run(() => ordersApi.addLine({ ...form, supplierId, bookId }))) emit('saved');
}
</script>

<template>
  <BaseDialog title="Order a book" @close="emit('close')">
    <form class="form" @submit.prevent="save">
      <label>
        Book
        <span v-if="book" class="spread">
          <strong>{{ book.title }}</strong> <button type="button" class="link" @click="book = null">Change</button>
        </span>
        <BookPicker v-else @choose="(chosen) => (book = chosen)" />
      </label>
      <label>Supplier <SupplierSelect v-model="form.supplierId" /></label>
      <div class="fields">
        <label>Number <input v-model.number="form.quantity" type="number" min="1" max="100" required /></label>
        <label>Price (€) <input v-model.number="form.unitPrice" type="number" min="0" step="0.01" required /></label>
      </div>
      <ErrorMessage :message="error" />
      <button type="submit" class="primary" :disabled="busy || !book || form.supplierId === null">Add to the order</button>
    </form>
  </BaseDialog>
</template>
