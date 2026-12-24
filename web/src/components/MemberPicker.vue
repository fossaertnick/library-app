<script setup lang="ts">
import { ref } from 'vue';
import { membersApi } from '../api/members';
import { useDebounce } from '../composables/useDebounce';
import type { Member } from '../types/members';

// Search a member on name or card number and choose one from the results
withDefaults(defineProps<{ placeholder?: string }>(), { placeholder: 'Name or card number' });
const selected = defineModel<Member | null>({ required: true });

const search = ref('');
const results = ref<Member[]>([]);

const find = useDebounce(async () => {
  results.value = search.value.trim() ? (await membersApi.list({ search: search.value })).slice(0, 6) : [];
});

function choose(member: Member | null): void {
  selected.value = member;
  search.value = '';
  results.value = [];
}
</script>

<template>
  <div class="picker">
    <div v-if="selected" class="chosen">
      <span>
        <strong>{{ selected.name }}</strong> <span class="muted">{{ selected.cardNumber }}</span>
      </span>
      <button type="button" class="link" @click="choose(null)">Change</button>
    </div>
    <template v-else>
      <input v-model="search" type="search" :placeholder="placeholder" aria-label="Member" @input="find" />
      <ul v-if="results.length" class="plain results">
        <li v-for="member in results" :key="member.id">
          <button type="button" @click="choose(member)">
            {{ member.name }} <span class="muted small">{{ member.cardNumber }}</span>
          </button>
        </li>
      </ul>
    </template>
  </div>
</template>

<style scoped>
.picker {
  position: relative;
}

.picker input {
  width: 100%;
}

.chosen {
  display: flex;
  justify-content: space-between;
  padding: 0.45rem 0.6rem;
  background: var(--accent-soft);
  border-radius: 7px;
}

.results {
  position: absolute;
  z-index: 5;
  width: 100%;
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 7px;
  box-shadow: 0 8px 20px rgb(0 0 0 / 12%);
}

.results button {
  width: 100%;
  text-align: left;
  border: none;
}
</style>
