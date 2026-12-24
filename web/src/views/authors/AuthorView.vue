<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { authorsApi } from '../../api/authors';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import { useRouteId } from '../../composables/useRouteId';
import AuthorDialog from './AuthorDialog.vue';
import MergeDialog from './MergeDialog.vue';

const id = useRouteId();
const router = useRouter();
const { busy, error, run } = useAction();
const { data: author, loadError, reload } = useLoad(() => authorsApi.get(id));
const dialog = ref<'edit' | 'merge' | null>(null);

const facts = computed(() =>
  [author.value?.country, author.value?.born && `born in ${author.value.born}`].filter(Boolean).join(', '),
);

function saved(): void {
  dialog.value = null;
  void reload();
}

async function remove(): Promise<void> {
  if (confirm(`Remove ${author.value?.name}?`) && (await run(() => authorsApi.remove(id)))) await router.push('/authors');
}
</script>

<template>
  <ErrorMessage :message="error || loadError" />
  <template v-if="author">
    <PageHeader :title="author.name" :subtitle="facts" :back="{ to: '/authors', label: 'Authors' }">
      <button type="button" @click="dialog = 'edit'">Edit</button>
      <button type="button" @click="dialog = 'merge'">Merge</button>
      <button v-if="author.books.length === 0" type="button" class="danger" :disabled="busy" @click="remove">Remove</button>
    </PageHeader>
    <p v-if="author.biography">{{ author.biography }}</p>
    <h2>Books</h2>
    <ul>
      <li v-for="book in author.books" :key="book.id">
        <RouterLink :to="`/books/${book.id}`">{{ book.title }}</RouterLink>
        <span v-if="book.year" class="muted"> ({{ book.year }})</span>
      </li>
    </ul>
    <p v-if="author.books.length === 0" class="muted">No books in the catalogue.</p>
    <AuthorDialog v-if="dialog === 'edit'" :author="author" @close="dialog = null" @saved="saved" />
    <MergeDialog v-if="dialog === 'merge'" :author="author" @close="dialog = null" @saved="saved" />
  </template>
</template>
