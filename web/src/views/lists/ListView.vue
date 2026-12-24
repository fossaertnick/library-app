<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { listsApi } from '../../api/community';
import BookPicker from '../../components/BookPicker.vue';
import EmptyState from '../../components/EmptyState.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import StatusBadge from '../../components/StatusBadge.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import { useRouteId } from '../../composables/useRouteId';
import type { ReadingListDetail } from '../../types/community';
import ListDialog from './ListDialog.vue';

const id = useRouteId();
const router = useRouter();
const { busy, error, run } = useAction();
const { data: list, loadError, reload } = useLoad(() => listsApi.get(id));
const editing = ref(false);

// Every change answers with the new list
const change = (action: () => Promise<ReadingListDetail>) => run(async () => (list.value = await action()));

function saved(): void {
  editing.value = false;
  void reload();
}

async function remove(): Promise<void> {
  if (confirm(`Remove the list "${list.value?.name}"?`) && (await run(() => listsApi.remove(id)))) await router.push('/lists');
}
</script>

<template>
  <ErrorMessage :message="error || loadError" />
  <template v-if="list">
    <PageHeader :title="list.name" :subtitle="list.description" :back="{ to: '/lists', label: 'Reading lists' }">
      <StatusBadge v-if="!list.isPublic">Private</StatusBadge>
      <button type="button" @click="editing = true">Edit</button>
      <button type="button" class="danger" :disabled="busy" @click="remove">Remove</button>
    </PageHeader>
    <BookPicker @choose="(book) => change(() => listsApi.addBook(id, book.id))" />
    <ol v-if="list.books.length">
      <li v-for="(book, i) in list.books" :key="book.id">
        <div class="spread">
          <span>
            <RouterLink :to="`/books/${book.id}`">{{ book.title }}</RouterLink>
            <span class="muted small"> {{ book.authors.join(', ') }}</span>
          </span>
          <span class="row">
            <button type="button" :disabled="busy || i === 0" aria-label="Move up" @click="change(() => listsApi.moveBook(id, book.id, 'up'))">↑</button>
            <button type="button" :disabled="busy || i === list.books.length - 1" aria-label="Move down" @click="change(() => listsApi.moveBook(id, book.id, 'down'))">↓</button>
            <button type="button" :disabled="busy" @click="change(() => listsApi.removeBook(id, book.id))">Remove</button>
          </span>
        </div>
      </li>
    </ol>
    <EmptyState v-else>Search a book above to start this list.</EmptyState>
    <ListDialog v-if="editing" :list="list" @close="editing = false" @saved="saved" />
  </template>
</template>

<style scoped>
li {
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--line);
}
</style>
