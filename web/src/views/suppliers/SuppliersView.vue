<script setup lang="ts">
import { reactive, ref } from 'vue';
import { suppliersApi } from '../../api/purchasing';
import EmptyState from '../../components/EmptyState.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import type { Supplier, SupplierInput } from '../../types/purchasing';

const EMPTY: SupplierInput = { name: '', email: '', discountPercent: 0 };
const { busy, error, run } = useAction();
const { data: suppliers, loadError, reload } = useLoad(suppliersApi.list);
const editingId = ref<number | null>(null);
const form = reactive({ ...EMPTY });

function edit(supplier: Supplier): void {
  editingId.value = supplier.id;
  Object.assign(form, { name: supplier.name, email: supplier.email, discountPercent: supplier.discountPercent });
}

function reset(): void {
  editingId.value = null;
  Object.assign(form, EMPTY);
}

const save = () =>
  run(async () => {
    if (editingId.value === null) await suppliersApi.create(form);
    else await suppliersApi.update(editingId.value, form);
    reset();
    await reload();
  });

async function remove(supplier: Supplier): Promise<void> {
  if (!confirm(`Remove ${supplier.name}?`)) return;
  await run(async () => {
    await suppliersApi.remove(supplier.id);
    await reload();
  });
}
</script>

<template>
  <PageHeader title="Suppliers" subtitle="Where the library buys its books." />
  <form class="row card" @submit.prevent="save">
    <input v-model="form.name" placeholder="Name" required aria-label="Name" />
    <input v-model="form.email" type="email" placeholder="E-mail" required aria-label="E-mail" />
    <label>Discount <input v-model.number="form.discountPercent" type="number" min="0" max="80" /> %</label>
    <button type="submit" class="primary" :disabled="busy">{{ editingId === null ? 'Add supplier' : 'Save' }}</button>
    <button v-if="editingId !== null" type="button" @click="reset">Cancel</button>
  </form>
  <ErrorMessage :message="error || loadError" />
  <table v-if="suppliers?.length">
    <thead>
      <tr><th>Name</th><th>E-mail</th><th class="number">Discount</th><th></th></tr>
    </thead>
    <tbody>
      <tr v-for="supplier in suppliers" :key="supplier.id">
        <td>{{ supplier.name }}</td>
        <td>{{ supplier.email }}</td>
        <td class="number">{{ supplier.discountPercent }}%</td>
        <td class="actions">
          <button type="button" @click="edit(supplier)">Edit</button>
          <button type="button" class="danger" :disabled="busy" @click="remove(supplier)">Remove</button>
        </td>
      </tr>
    </tbody>
  </table>
  <EmptyState v-else-if="suppliers">No suppliers yet.</EmptyState>
</template>

<style scoped>
form {
  margin-bottom: 1rem;
}

input[type='number'] {
  width: 5rem;
}
</style>
