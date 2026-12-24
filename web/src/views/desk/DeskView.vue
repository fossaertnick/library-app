<script setup lang="ts">
import { ref } from 'vue';
import PageHeader from '../../components/PageHeader.vue';
import TabBar from '../../components/TabBar.vue';
import LendPanel from './LendPanel.vue';
import ReturnPanel from './ReturnPanel.vue';

type Tab = 'lend' | 'return';
const tab = ref<Tab>('lend');
const tabs: { value: Tab; label: string }[] = [
  { value: 'lend', label: 'Check out' },
  { value: 'return', label: 'Return' },
];
</script>

<template>
  <PageHeader title="Desk" subtitle="Scan books to lend them to a member or to take them back." />
  <TabBar v-model="tab" :tabs="tabs" />
  <!-- both stay alive, so switching does not lose the list of scanned books -->
  <KeepAlive>
    <LendPanel v-if="tab === 'lend'" />
    <ReturnPanel v-else />
  </KeepAlive>
</template>
