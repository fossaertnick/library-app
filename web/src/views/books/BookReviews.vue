<script setup lang="ts">
import { ref } from 'vue';
import { reviewsApi } from '../../api/community';
import ErrorMessage from '../../components/ErrorMessage.vue';
import MemberPicker from '../../components/MemberPicker.vue';
import StarRating from '../../components/StarRating.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import { day } from '../../lib/format';
import type { Member } from '../../types/members';

const props = defineProps<{ bookId: number }>();
const emit = defineEmits<{ changed: [] }>();
const { busy, error, run } = useAction();
const { data: reviews, reload } = useLoad(() => reviewsApi.ofBook(props.bookId));

const writing = ref(false);
const member = ref<Member | null>(null);
const rating = ref<number | null>(null);
const text = ref('');
const notice = ref('');

async function save(): Promise<void> {
  if (!member.value || rating.value === null) {
    error.value = 'Choose a member and a number of stars.';
    return;
  }
  const review = { memberId: member.value.id, rating: rating.value, text: text.value };
  if (!(await run(() => reviewsApi.add(props.bookId, review)))) return;
  notice.value = text.value.trim() ? 'Thank you. The review appears after the staff has read it.' : 'Thank you for the rating.';
  writing.value = false;
  member.value = null;
  rating.value = null;
  text.value = '';
  await reload();
  emit('changed');
}
</script>

<template>
  <div class="spread">
    <h2>Reviews</h2>
    <button v-if="!writing" type="button" @click="writing = true">Write a review</button>
  </div>
  <p v-if="notice" class="notice" role="status">{{ notice }}</p>

  <form v-if="writing" class="form card" @submit.prevent="save">
    <MemberPicker v-model="member" />
    <StarRating v-model="rating" editable />
    <textarea v-model="text" rows="3" placeholder="What did you think of it? (optional)"></textarea>
    <ErrorMessage :message="error" />
    <div class="row">
      <button type="submit" class="primary" :disabled="busy">Save review</button>
      <button type="button" @click="writing = false">Cancel</button>
    </div>
  </form>

  <article v-for="review in reviews" :key="review.id">
    <div class="row">
      <StarRating :model-value="review.rating" />
      <span class="muted small">{{ review.memberName }}, {{ day(review.createdOn) }}</span>
    </div>
    <p v-if="review.text">{{ review.text }}</p>
  </article>
  <p v-if="reviews?.length === 0" class="muted">No reviews yet.</p>
</template>

<style scoped>
article {
  padding: 0.6rem 0;
  border-bottom: 1px solid var(--line);
}

article p {
  margin: 0.3rem 0 0;
}
</style>
