<script setup lang="ts">
import { suppliersApi } from '../../api/purchasing';
import { useLoad } from '../../composables/useLoad';

const supplierId = defineModel<number | null>({ required: true });
const { data: suppliers } = useLoad(suppliersApi.list);
</script>

<template>
  <select v-model="supplierId" required>
    <option :value="null" disabled>Choose a supplier…</option>
    <option v-for="supplier in suppliers" :key="supplier.id" :value="supplier.id">
      {{ supplier.name }}{{ supplier.discountPercent ? ` (−${supplier.discountPercent}%)` : '' }}
    </option>
  </select>
</template>
