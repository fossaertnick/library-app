<script setup lang="ts">
import { reactive, watch } from 'vue';
import { booksApi } from '../../api/books';
import { genresApi } from '../../api/genres';
import EmptyState from '../../components/EmptyState.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import { useDebounce } from '../../composables/useDebounce';
import { useLoad } from '../../composables/useLoad';
import { count } from '../../lib/format';
import type { BookSort } from '../../types/books';
import BookCard from './BookCard.vue';

const filter = reactive({
  search: '',
  genreId: null as number | null,
  language: '',
  available: false,
  sort: 'title' as BookSort,
});
const { data: books, loadError, reload } = useLoad(() => booksApi.list(filter));
const { data: genres } = useLoad(genresApi.list);
const { data: languages } = useLoad(booksApi.languages);
watch(filter, useDebounce(reload));

function clear(): void {
  Object.assign(filter, { search: '', genreId: null, language: '', available: false });
}
</script>

<template>
  <PageHeader title="Catalogue" :subtitle="books ? count(books.length, 'book') : ''">
    <RouterLink to="/books/import" class="button">Import</RouterLink>
    <RouterLink to="/books/new" class="button primary">Add book</RouterLink>
  </PageHeader>

  <div class="filters">
    <input v-model="filter.search" type="search" placeholder="Title, author or ISBN" />
    <select v-model="filter.genreId" aria-label="Genre">
      <option :value="null">All genres</option>
      <option v-for="genre in genres" :key="genre.id" :value="genre.id">{{ genre.name }} ({{ genre.bookCount }})</option>
    </select>
    <select v-model="filter.language" aria-label="Language">
      <option value="">All languages</option>
      <option v-for="language in languages" :key="language">{{ language }}</option>
    </select>
    <select v-model="filter.sort" aria-label="Sort by">
      <option value="title">Sort by title</option>
      <option value="year">Newest year first</option>
      <option value="added">Last added first</option>
      <option value="popular">Most lent first</option>
    </select>
    <label><input v-model="filter.available" type="checkbox" /> Only available</label>
  </div>

  <ErrorMessage :message="loadError" />
  <div v-if="books?.length" class="grid">
    <BookCard v-for="book in books" :key="book.id" :book="book" />
  </div>
  <EmptyState v-else-if="books">
    No book matches these filters. <button type="button" class="link" @click="clear">Clear the filters</button>
  </EmptyState>
</template>
