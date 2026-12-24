<script setup lang="ts">
import { shelvesApi } from '../../api/shelves';
import { useLoad } from '../../composables/useLoad';

// All shelves with the room that is left; a full shelf cannot be chosen
const shelfId = defineModel<number | null>({ required: true });
const { data: shelves } = useLoad(shelvesApi.list);
</script>

<template>
  <select v-model="shelfId">
    <option :value="null">No shelf yet</option>
    <option v-for="shelf in shelves" :key="shelf.id" :value="shelf.id" :disabled="shelf.copyCount >= shelf.capacity">
      {{ shelf.code }} – {{ shelf.description }} ({{ shelf.capacity - shelf.copyCount }} free)
    </option>
  </select>
</template>
