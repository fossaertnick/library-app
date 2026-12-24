<script setup lang="ts">
import { ref, watch } from 'vue';
import { libraryApi } from '../../api/library';
import EmptyState from '../../components/EmptyState.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import { useLoad } from '../../composables/useLoad';
import { moment } from '../../lib/format';
import type { ActivityArea } from '../../types/library';

const AREA_LABELS: Record<ActivityArea, string> = {
  catalogue: 'Catalogue',
  lending: 'Lending',
  members: 'Members',
  events: 'Events',
  purchasing: 'Buying',
  settings: 'Settings',
};

const area = ref<ActivityArea | ''>('');
const page = ref(1);
const { data, loadError, reload } = useLoad(() => libraryApi.activity(area.value, page.value));

// another area starts at the first page again
watch(area, () => (page.value === 1 ? reload() : (page.value = 1)));
watch(page, reload);
</script>

<template>
  <PageHeader title="Activity" subtitle="What happened in the library, the latest first." />
  <select v-model="area" aria-label="Area">
    <option value="">Everything</option>
    <option v-for="(label, value) in AREA_LABELS" :key="value" :value="value">{{ label }}</option>
  </select>
  <ErrorMessage :message="loadError" />
  <template v-if="data">
    <ul v-if="data.entries.length" class="plain">
      <li v-for="entry in data.entries" :key="entry.id">
        <span class="muted small">{{ moment(entry.at) }}</span> <span>{{ entry.text }}</span>
      </li>
    </ul>
    <EmptyState v-else>Nothing happened here yet.</EmptyState>
    <div v-if="data.pages > 1" class="row">
      <button type="button" :disabled="page === 1" @click="page--">Newer</button>
      <span>Page {{ page }} of {{ data.pages }}</span>
      <button type="button" :disabled="page === data.pages" @click="page++">Older</button>
    </div>
  </template>
</template>

<style scoped>
ul {
  margin: 1rem 0;
}

li {
  display: grid;
  grid-template-columns: 170px 1fr;
  padding: 0.4rem 0;
  border-bottom: 1px solid var(--line);
}
</style>
