<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { booksApi } from '../../api/books';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import StarRating from '../../components/StarRating.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import { useRouteId } from '../../composables/useRouteId';
import { count } from '../../lib/format';
import AddToListDialog from './AddToListDialog.vue';
import BookCard from './BookCard.vue';
import BookReviews from './BookReviews.vue';
import CopyTable from './CopyTable.vue';
import HoldDialog from './HoldDialog.vue';

const id = useRouteId();
const router = useRouter();
const { busy, error, run } = useAction();
const { data: book, loadError, reload } = useLoad(() => booksApi.get(id));
const { data: similar } = useLoad(() => booksApi.similar(id));
const dialog = ref<'hold' | 'list' | null>(null);

const facts = computed(() => {
  const b = book.value;
  if (!b) return [];
  return [b.year, b.pages && `${b.pages} pages`, b.language, b.genre?.name, b.isbn && `ISBN ${b.isbn}`].filter(Boolean);
});

function saved(): void {
  dialog.value = null;
  void reload();
}

async function remove(): Promise<void> {
  if (!confirm(`Remove "${book.value?.title}" from the catalogue? Its reviews and holds are removed too.`)) return;
  if (await run(() => booksApi.remove(id))) await router.push('/books');
}
</script>

<template>
  <ErrorMessage :message="error || loadError" />
  <template v-if="book">
    <PageHeader :title="book.title" :subtitle="book.subtitle" :back="{ to: '/books', label: 'Catalogue' }">
      <button type="button" @click="dialog = 'list'">Add to a list</button>
      <button v-if="book.available === 0 && book.copies > 0" type="button" class="primary" @click="dialog = 'hold'">
        Place hold
      </button>
      <RouterLink :to="`/books/${id}/edit`" class="button">Edit</RouterLink>
      <button type="button" class="danger" :disabled="busy" @click="remove">Remove</button>
    </PageHeader>

    <p>
      by
      <template v-for="(name, i) in book.authors" :key="name">
        <template v-if="i > 0">, </template><RouterLink :to="`/authors/${book.authorIds[i]}`">{{ name }}</RouterLink>
      </template>
    </p>
    <p class="muted">{{ facts.join(' · ') }}</p>
    <div class="row">
      <StarRating :model-value="book.rating" />
      <span class="muted small">lent {{ book.timesLent }}×<template v-if="book.waiting"> · {{ count(book.waiting, 'member') }} waiting</template></span>
    </div>
    <p v-if="book.summary" class="summary">{{ book.summary }}</p>

    <CopyTable :book-id="id" :copies="book.copyList" @changed="reload" />
    <BookReviews :book-id="id" @changed="reload" />

    <template v-if="similar?.length">
      <h2>Similar books</h2>
      <div class="grid"><BookCard v-for="other in similar" :key="other.id" :book="other" /></div>
    </template>

    <HoldDialog v-if="dialog === 'hold'" :book-id="id" :title="book.title" @close="dialog = null" @saved="saved" />
    <AddToListDialog v-if="dialog === 'list'" :book-id="id" @close="dialog = null" />
  </template>
</template>

<style scoped>
.summary {
  max-width: 65ch;
  line-height: 1.6;
}
</style>
