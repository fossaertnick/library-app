<script setup lang="ts">
import { computed, ref } from 'vue';
import EmptyState from '../../components/EmptyState.vue';
import MemberPicker from '../../components/MemberPicker.vue';
import type { EventDetail } from '../../types/community';
import type { Member } from '../../types/members';

const props = defineProps<{ event: EventDetail; busy: boolean; canRegister: boolean; canTick: boolean }>();
const emit = defineEmits<{ register: [memberId: number]; unregister: [memberId: number]; tick: [memberId: number] }>();

const member = ref<Member | null>(null);
const registered = computed(() => props.event.registrations.filter((r) => r.status === 'registered'));
const waiting = computed(() => props.event.registrations.filter((r) => r.status === 'waiting'));
const isFull = computed(() => registered.value.length >= props.event.capacity);

function register(): void {
  if (!member.value) return;
  emit('register', member.value.id);
  member.value = null;
}
</script>

<template>
  <form v-if="canRegister" class="add" @submit.prevent="register">
    <MemberPicker v-model="member" placeholder="Register a member" />
    <button type="submit" class="primary" :disabled="busy || !member">{{ isFull ? 'Add to the waiting list' : 'Register' }}</button>
  </form>

  <h2>Registered ({{ registered.length }} of {{ event.capacity }})</h2>
  <ul v-if="registered.length" class="plain">
    <li v-for="registration in registered" :key="registration.memberId" class="spread">
      <label>
        <input
          v-if="canTick"
          type="checkbox"
          :checked="registration.attended"
          :disabled="busy"
          @change="emit('tick', registration.memberId)"
        />
        {{ registration.memberName }}
      </label>
      <button v-if="canRegister" type="button" :disabled="busy" @click="emit('unregister', registration.memberId)">Remove</button>
    </li>
  </ul>
  <EmptyState v-else>Nobody has registered yet.</EmptyState>

  <template v-if="waiting.length">
    <h2>Waiting list</h2>
    <ol>
      <li v-for="registration in waiting" :key="registration.memberId">
        <span class="spread">
          {{ registration.memberName }}
          <button v-if="canRegister" type="button" :disabled="busy" @click="emit('unregister', registration.memberId)">Remove</button>
        </span>
      </li>
    </ol>
  </template>
</template>

<style scoped>
.add {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0.6rem;
  max-width: 560px;
}

li {
  padding: 0.4rem 0;
  border-bottom: 1px solid var(--line);
}
</style>
