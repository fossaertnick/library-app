<script setup lang="ts">
import { ref, watch } from 'vue';
import { authorsApi } from '../../api/authors';
import EmptyState from '../../components/EmptyState.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import { useDebounce } from '../../composables/useDebounce';
import { useLoad } from '../../composables/useLoad';
import AuthorDialog from './AuthorDialog.vue';

const search = ref('');
const adding = ref(false);
const { data: authors, loadError, reload } = useLoad(() => authorsApi.list(search.value));
watch(search, useDebounce(reload));

function saved(): void {
  adding.value = false;
  void reload();
}
</script>

<template>
  <PageHeader title="Authors">
    <button type="button" class="primary" @click="adding = true">Add author</button>
  </PageHeader>
  <div class="filters"><input v-model="search" type="search" placeholder="Name" /></div>
  <ErrorMessage :message="loadError" />
  <table v-if="authors?.length">
    <thead>
      <tr><th>Name</th><th>Country</th><th>Born</th><th class="number">Books</th></tr>
    </thead>
    <tbody>
      <tr v-for="author in authors" :key="author.id">
        <td><RouterLink :to="`/authors/${author.id}`">{{ author.name }}</RouterLink></td>
        <td>{{ author.country || '–' }}</td>
        <td>{{ author.born ?? '–' }}</td>
        <td class="number">{{ author.bookCount }}</td>
      </tr>
    </tbody>
  </table>
  <EmptyState v-else-if="authors">No authors found.</EmptyState>
  <AuthorDialog v-if="adding" @close="adding = false" @saved="saved" />
</template>
