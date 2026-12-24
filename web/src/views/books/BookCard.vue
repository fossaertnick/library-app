<script setup lang="ts">
import StarRating from '../../components/StarRating.vue';
import StatusBadge from '../../components/StatusBadge.vue';
import type { BookListItem } from '../../types/books';

defineProps<{ book: BookListItem }>();
</script>

<template>
  <RouterLink :to="`/books/${book.id}`" class="card book" :style="{ borderLeftColor: book.genre?.color ?? 'var(--line)' }">
    <h3>{{ book.title }}</h3>
    <p class="muted small">{{ book.authors.join(', ') }}<template v-if="book.year"> · {{ book.year }}</template></p>
    <div class="spread">
      <StatusBadge :tone="book.available > 0 ? 'good' : 'warning'">
        {{ book.copies === 0 ? 'No copies' : `${book.available} of ${book.copies} available` }}
      </StatusBadge>
      <StarRating v-if="book.rating !== null" :model-value="book.rating" />
    </div>
  </RouterLink>
</template>

<style scoped>
.book {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  color: inherit;
  text-decoration: none;
  border-left-width: 6px;
}

.book:hover {
  box-shadow: 0 4px 14px rgb(0 0 0 / 10%);
}

p {
  margin: 0 0 0.6rem;
}
</style>
