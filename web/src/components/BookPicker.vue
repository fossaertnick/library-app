<script setup lang="ts">
import { ref } from 'vue';
import { booksApi } from '../api/books';
import { useDebounce } from '../composables/useDebounce';
import type { BookListItem } from '../types/books';

// Search a book on title or author; choosing one tells the parent and empties the field
const emit = defineEmits<{ choose: [book: BookListItem] }>();

const search = ref('');
const results = ref<BookListItem[]>([]);

const find = useDebounce(async () => {
  results.value = search.value.trim() ? (await booksApi.list({ search: search.value })).slice(0, 6) : [];
});

function choose(book: BookListItem): void {
  emit('choose', book);
  search.value = '';
  results.value = [];
}
</script>

<template>
  <div class="picker">
    <input v-model="search" type="search" placeholder="Title or author" aria-label="Book" @input="find" />
    <ul v-if="results.length" class="plain">
      <li v-for="book in results" :key="book.id">
        <button type="button" @click="choose(book)">
          {{ book.title }} <span class="muted small">{{ book.authors.join(', ') }}</span>
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.picker {
  position: relative;
}

input {
  width: 100%;
}

ul {
  position: absolute;
  z-index: 5;
  width: 100%;
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 7px;
  box-shadow: 0 8px 20px rgb(0 0 0 / 12%);
}

li button {
  width: 100%;
  text-align: left;
  border: none;
}
</style>
