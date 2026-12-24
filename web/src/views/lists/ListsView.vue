<script setup lang="ts">
import { ref } from 'vue';
import { listsApi } from '../../api/community';
import EmptyState from '../../components/EmptyState.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import { useLoad } from '../../composables/useLoad';
import { count } from '../../lib/format';
import ListDialog from './ListDialog.vue';

const { data: lists, loadError, reload } = useLoad(() => listsApi.list());
const adding = ref(false);

function saved(): void {
  adding.value = false;
  void reload();
}
</script>

<template>
  <PageHeader title="Reading lists" subtitle="Lists of the library and lists that members share.">
    <button type="button" class="primary" @click="adding = true">New list</button>
  </PageHeader>
  <ErrorMessage :message="loadError" />
  <div v-if="lists?.length" class="grid">
    <RouterLink v-for="list in lists" :key="list.id" :to="`/lists/${list.id}`" class="card">
      <h3>{{ list.name }}</h3>
      <p class="muted small">{{ list.ownerName ? `by ${list.ownerName}` : 'by the library' }} · {{ count(list.bookCount, 'book') }}</p>
      <p>{{ list.description }}</p>
    </RouterLink>
  </div>
  <EmptyState v-else-if="lists">No lists yet.</EmptyState>
  <ListDialog v-if="adding" @close="adding = false" @saved="saved" />
</template>

<style scoped>
.card {
  color: inherit;
  text-decoration: none;
}

p {
  margin: 0 0 0.4rem;
}
</style>
