<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { membersApi } from '../../api/members';
import EmptyState from '../../components/EmptyState.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import { useDebounce } from '../../composables/useDebounce';
import { useLoad } from '../../composables/useLoad';
import { count, day, euro } from '../../lib/format';
import { MEMBER_STATE_LABELS, MEMBER_TYPE_LABELS, type Member, type MemberFilter } from '../../types/members';
import MemberDialog from './MemberDialog.vue';
import MemberStateBadge from './MemberStateBadge.vue';

const router = useRouter();
const filter = reactive<MemberFilter>({ search: '', state: '', type: '' });
const adding = ref(false);
const { data: members, loadError, reload } = useLoad(() => membersApi.list(filter));
watch(filter, useDebounce(reload));
const exportUrl = computed(() => membersApi.exportUrl(filter));

const registered = (member: Member) => router.push(`/members/${member.id}`);
</script>

<template>
  <PageHeader title="Members" :subtitle="members ? count(members.length, 'member') : ''">
    <a :href="exportUrl" class="button" download>Export (CSV)</a>
    <button type="button" class="primary" @click="adding = true">New member</button>
  </PageHeader>
  <div class="filters">
    <input v-model="filter.search" type="search" placeholder="Name, card number or e-mail" />
    <select v-model="filter.state" aria-label="State">
      <option value="">All states</option>
      <option v-for="(label, value) in MEMBER_STATE_LABELS" :key="value" :value="value">{{ label }}</option>
    </select>
    <select v-model="filter.type" aria-label="Type">
      <option value="">All types</option>
      <option v-for="(label, value) in MEMBER_TYPE_LABELS" :key="value" :value="value">{{ label }}</option>
    </select>
  </div>
  <ErrorMessage :message="loadError" />
  <table v-if="members?.length">
    <thead>
      <tr><th>Name</th><th>Card</th><th>Type</th><th>State</th><th>Until</th><th class="number">Books</th><th class="number">Owes</th></tr>
    </thead>
    <tbody>
      <tr v-for="member in members" :key="member.id">
        <td><RouterLink :to="`/members/${member.id}`">{{ member.name }}</RouterLink></td>
        <td>{{ member.cardNumber }}</td>
        <td>{{ MEMBER_TYPE_LABELS[member.type] }}</td>
        <td><MemberStateBadge :state="member.state" /></td>
        <td>{{ day(member.expiresOn) }}</td>
        <td class="number">{{ member.loans }}<span v-if="member.late" class="late"> ({{ member.late }} late)</span></td>
        <td class="number">{{ member.owes > 0 ? euro(member.owes) : '–' }}</td>
      </tr>
    </tbody>
  </table>
  <EmptyState v-else-if="members">No members found.</EmptyState>
  <MemberDialog v-if="adding" @close="adding = false" @saved="registered" />
</template>

<style scoped>
.late {
  color: var(--danger);
}
</style>
