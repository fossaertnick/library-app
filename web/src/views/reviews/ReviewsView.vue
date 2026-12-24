<script setup lang="ts">
import { reviewsApi } from '../../api/community';
import EmptyState from '../../components/EmptyState.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import StarRating from '../../components/StarRating.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import { day } from '../../lib/format';

const { busy, error, run } = useAction();
const { data: reviews, loadError, reload } = useLoad(reviewsApi.pending);

const decide = (action: () => Promise<unknown>) =>
  run(async () => {
    await action();
    await reload();
  });
</script>

<template>
  <PageHeader title="Reviews" subtitle="New reviews appear with the book after somebody of the staff has read them." />
  <ErrorMessage :message="error || loadError" />
  <article v-for="review in reviews" :key="review.id" class="card">
    <div class="spread">
      <RouterLink :to="`/books/${review.bookId}`">{{ review.title }}</RouterLink>
      <StarRating :model-value="review.rating" />
    </div>
    <p>{{ review.text }}</p>
    <div class="spread">
      <span class="muted small">{{ review.memberName }}, {{ day(review.createdOn) }}</span>
      <span class="row">
        <button type="button" :disabled="busy" @click="decide(() => reviewsApi.hide(review.id))">Hide</button>
        <button type="button" class="primary" :disabled="busy" @click="decide(() => reviewsApi.publish(review.id))">Publish</button>
      </span>
    </div>
  </article>
  <EmptyState v-if="reviews?.length === 0">There are no reviews to read.</EmptyState>
</template>

<style scoped>
article {
  margin-bottom: 0.8rem;
}
</style>
