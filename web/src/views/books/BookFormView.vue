<script setup lang="ts">
import { onMounted, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { booksApi } from '../../api/books';
import { genresApi } from '../../api/genres';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import { useRouteId } from '../../composables/useRouteId';
import type { BookInput } from '../../types/books';
import AuthorChoice from './AuthorChoice.vue';

// Used for a new book (/books/new) and to change one (/books/:id/edit)
const id = useRouteId();
const isNew = Number.isNaN(id);
const router = useRouter();
const { busy, error, run } = useAction();
const { data: genres } = useLoad(genresApi.list);
const form = reactive<BookInput>({
  title: '',
  subtitle: '',
  authorIds: [],
  genreId: null,
  isbn: '',
  year: null,
  language: 'English',
  pages: null,
  summary: '',
});

onMounted(async () => {
  if (isNew) return;
  await run(async () => {
    const { title, subtitle, authorIds, genreId, isbn, year, language, pages, summary } = await booksApi.get(id);
    Object.assign(form, { title, subtitle, authorIds, genreId, isbn: isbn ?? '', year, language, pages, summary });
  });
});

async function save(): Promise<void> {
  await run(async () => {
    const saved = isNew ? await booksApi.create(form) : await booksApi.update(id, form);
    await router.push(`/books/${saved.id}`);
  });
}
</script>

<template>
  <PageHeader
    :title="isNew ? 'Add book' : 'Edit book'"
    :back="isNew ? { to: '/books', label: 'Catalogue' } : { to: `/books/${id}`, label: 'Back to the book' }"
  />
  <form class="form card" @submit.prevent="save">
    <label>Title <input v-model="form.title" required maxlength="200" /></label>
    <label>Subtitle <input v-model="form.subtitle" maxlength="200" /></label>
    <AuthorChoice v-model="form.authorIds" />
    <div class="fields">
      <label>
        Genre
        <select v-model="form.genreId">
          <option :value="null">No genre</option>
          <option v-for="genre in genres" :key="genre.id" :value="genre.id">{{ genre.name }}</option>
        </select>
      </label>
      <label>Language <input v-model="form.language" required /></label>
      <label>Year <input v-model.number="form.year" type="number" /></label>
      <label>Pages <input v-model.number="form.pages" type="number" min="1" /></label>
      <label>ISBN <input v-model="form.isbn" placeholder="978-…" /></label>
    </div>
    <label>Summary <textarea v-model="form.summary" rows="5"></textarea></label>
    <ErrorMessage :message="error" />
    <div class="row">
      <button type="submit" class="primary" :disabled="busy">{{ isNew ? 'Add book' : 'Save' }}</button>
      <button type="button" @click="router.back()">Cancel</button>
    </div>
  </form>
</template>
