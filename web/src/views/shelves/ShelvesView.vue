<script setup lang="ts">
import { computed, ref } from 'vue';
import { shelvesApi } from '../../api/shelves';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import { useLoad } from '../../composables/useLoad';
import ShelfDialog from './ShelfDialog.vue';

const { data: shelves, loadError, reload } = useLoad(shelvesApi.list);
const adding = ref(false);

const floors = computed(() => [...new Set(shelves.value?.map((s) => s.floor))]);
const onFloor = (floor: number) => shelves.value?.filter((s) => s.floor === floor) ?? [];

function saved(): void {
  adding.value = false;
  void reload();
}
</script>

<template>
  <PageHeader title="Shelves" subtitle="Where the books stand, and how full every shelf is.">
    <button type="button" class="primary" @click="adding = true">Add shelf</button>
  </PageHeader>
  <ErrorMessage :message="loadError" />
  <section v-for="floor in floors" :key="floor">
    <h2>{{ floor === 0 ? 'Ground floor' : `Floor ${floor}` }}</h2>
    <div class="grid">
      <RouterLink v-for="shelf in onFloor(floor)" :key="shelf.id" :to="`/shelves/${shelf.id}`" class="card">
        <h3>{{ shelf.code }}</h3>
        <span class="muted small">{{ shelf.description }}</span>
        <progress :value="shelf.copyCount" :max="shelf.capacity"></progress>
        <span class="small">{{ shelf.copyCount }} of {{ shelf.capacity }}</span>
      </RouterLink>
    </div>
  </section>
  <ShelfDialog v-if="adding" @close="adding = false" @saved="saved" />
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  color: inherit;
  text-decoration: none;
}

progress {
  width: 100%;
  margin: 0.5rem 0 0.2rem;
  accent-color: var(--accent);
}
</style>
