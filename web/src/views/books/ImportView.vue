<script setup lang="ts">
import { ref } from 'vue';
import { booksApi } from '../../api/books';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import { useAction } from '../../composables/useAction';
import { count } from '../../lib/format';
import type { ImportResult } from '../../types/books';

const EXAMPLE = 'title,author,isbn,year,language,genre\nLow Tide,Iris Vane;Tom Reed,,2024,English,Novel';

const { busy, error, run } = useAction();
const csv = ref('');
const result = ref<ImportResult | null>(null);

async function readFile(event: Event): Promise<void> {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (file) csv.value = await file.text();
}

const importBooks = () =>
  run(async () => {
    result.value = null;
    result.value = await booksApi.importCsv(csv.value);
  });
</script>

<template>
  <PageHeader title="Import books" subtitle="Add many books at once from a CSV file." :back="{ to: '/books', label: 'Catalogue' }" />
  <form class="form card" @submit.prevent="importBooks">
    <p>
      The first line holds the names of the columns. <strong>title</strong> and <strong>author</strong> are needed; put
      a semicolon between two authors. New authors and genres are added by themselves.
    </p>
    <label>File <input type="file" accept=".csv,text/csv" @change="readFile" /></label>
    <label>Or paste the lines <textarea v-model="csv" rows="8" :placeholder="EXAMPLE"></textarea></label>
    <ErrorMessage :message="error" />
    <div><button type="submit" class="primary" :disabled="busy || !csv.trim()">Import</button></div>
  </form>
  <section v-if="result">
    <p class="notice" role="status">{{ count(result.added, 'book') }} added.</p>
    <template v-if="result.skipped.length">
      <h2>{{ count(result.skipped.length, 'line') }} skipped</h2>
      <ul>
        <li v-for="line in result.skipped" :key="line.line">Line {{ line.line }}: {{ line.reason }}</li>
      </ul>
    </template>
  </section>
</template>
