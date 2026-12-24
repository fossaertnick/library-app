<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { membersApi } from '../../api/members';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import TabBar from '../../components/TabBar.vue';
import { useAction } from '../../composables/useAction';
import { useLoad } from '../../composables/useLoad';
import { useRouteId } from '../../composables/useRouteId';
import { day } from '../../lib/format';
import { MEMBER_TYPE_LABELS } from '../../types/members';
import MemberDialog from './MemberDialog.vue';
import MemberFines from './MemberFines.vue';
import MemberHolds from './MemberHolds.vue';
import MemberLists from './MemberLists.vue';
import MemberLoans from './MemberLoans.vue';
import MemberMessages from './MemberMessages.vue';
import MemberStateBadge from './MemberStateBadge.vue';

type Tab = 'loans' | 'holds' | 'fines' | 'messages' | 'lists';
const tabs: { value: Tab; label: string }[] = [
  { value: 'loans', label: 'Loans' },
  { value: 'holds', label: 'Holds' },
  { value: 'fines', label: 'Fines' },
  { value: 'messages', label: 'Messages' },
  { value: 'lists', label: 'Lists' },
];

const id = useRouteId();
const router = useRouter();
const { busy, error, run } = useAction();
const { data: member, loadError, reload } = useLoad(() => membersApi.get(id));
const tab = ref<Tab>('loans');
const editing = ref(false);

const change = (action: () => Promise<unknown>) =>
  run(async () => {
    await action();
    await reload();
  });

function block(): void {
  const reason = prompt('Why can this member not borrow any more?')?.trim();
  if (reason) void change(() => membersApi.block(id, reason));
}

function saved(): void {
  editing.value = false;
  void reload();
}

async function remove(): Promise<void> {
  if (!confirm(`End the membership of ${member.value?.name}?`)) return;
  if (await run(() => membersApi.remove(id))) await router.push('/members');
}
</script>

<template>
  <ErrorMessage :message="error || loadError" />
  <template v-if="member">
    <PageHeader :title="member.name" :back="{ to: '/members', label: 'Members' }">
      <button type="button" :disabled="busy" @click="change(() => membersApi.renew(id))">Renew membership</button>
      <button v-if="member.state === 'blocked'" type="button" :disabled="busy" @click="change(() => membersApi.unblock(id))">
        Unblock
      </button>
      <button v-else type="button" :disabled="busy" @click="block">Block</button>
      <button type="button" @click="editing = true">Edit</button>
      <button type="button" class="danger" :disabled="busy" @click="remove">End membership</button>
    </PageHeader>

    <section class="card">
      <p class="row">
        <MemberStateBadge :state="member.state" />
        <span>{{ MEMBER_TYPE_LABELS[member.type] }} · card {{ member.cardNumber }} · member since {{ day(member.joinedOn) }}, until {{ day(member.expiresOn) }}</span>
      </p>
      <p v-if="member.blockedReason" class="blocked">Blocked: {{ member.blockedReason }}</p>
      <p><a :href="`mailto:${member.email}`">{{ member.email }}</a><template v-if="member.phone"> · {{ member.phone }}</template></p>
      <p v-if="member.notes" class="muted">{{ member.notes }}</p>
    </section>

    <TabBar v-model="tab" :tabs="tabs" />
    <MemberLoans v-if="tab === 'loans'" :member-id="id" @changed="reload" />
    <MemberHolds v-else-if="tab === 'holds'" :member-id="id" />
    <MemberFines v-else-if="tab === 'fines'" :member="member" @changed="reload" />
    <MemberMessages v-else-if="tab === 'messages'" :member-id="id" />
    <MemberLists v-else :member-id="id" />

    <MemberDialog v-if="editing" :member="member" @close="editing = false" @saved="saved" />
  </template>
</template>

<style scoped>
.card p {
  margin: 0.3rem 0;
}

.blocked {
  color: var(--danger);
}
</style>
