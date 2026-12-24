<script setup lang="ts">
// Shows a rating, or lets the user choose one when "editable" is set
const props = defineProps<{ editable?: boolean }>();
const rating = defineModel<number | null>({ required: true });

function choose(star: number): void {
  if (props.editable) rating.value = star;
}
</script>

<template>
  <span class="stars" :class="{ editable }" :title="rating ? `${rating} out of 5` : 'No rating yet'">
    <button
      v-for="star in 5"
      :key="star"
      type="button"
      :disabled="!editable"
      :class="{ on: rating !== null && star <= Math.round(rating) }"
      :aria-label="`${star} out of 5`"
      @click="choose(star)"
    >
      ★
    </button>
  </span>
</template>

<style scoped>
button {
  padding: 0;
  color: #d6cfc0;
  background: none;
  border: none;
  opacity: 1;
}

.editable button {
  font-size: 1.6rem;
}

button.on {
  color: #d99a1c;
}
</style>
