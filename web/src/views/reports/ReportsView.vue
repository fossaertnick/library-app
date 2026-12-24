<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { reportsApi } from '../../api/library';
import BarList from '../../components/BarList.vue';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import { useLoad } from '../../composables/useLoad';
import MonthChart from './MonthChart.vue';
import UnusedCopies from './UnusedCopies.vue';

const months = ref(12);
const { data: loans, loadError } = useLoad(reportsApi.loans);
const { data: genres } = useLoad(reportsApi.genres);
const { data: popular, reload: reloadPopular } = useLoad(() => reportsApi.popular(months.value));
watch(months, reloadPopular);

const popularBars = computed(() => (popular.value ?? []).map((b) => ({ label: b.title, value: b.loans, to: `/books/${b.bookId}` })));
const genreBars = computed(() => (genres.value ?? []).map((g) => ({ label: g.name, value: g.loans, color: g.color })));
</script>

<template>
  <PageHeader title="Reports">
    <a :href="reportsApi.loansCsvUrl" class="button" download>Download loans (CSV)</a>
  </PageHeader>
  <ErrorMessage :message="loadError" />

  <h2>Loans per month</h2>
  <MonthChart v-if="loans" :months="loans" />

  <div class="spread">
    <h2>Most popular books</h2>
    <select v-model="months" aria-label="Period">
      <option :value="1">Last month</option>
      <option :value="3">Last 3 months</option>
      <option :value="12">Last 12 months</option>
    </select>
  </div>
  <div class="card">
    <BarList :bars="popularBars" />
    <p v-if="popular?.length === 0" class="muted">Nothing was lent in this period.</p>
  </div>

  <h2>Loans per genre</h2>
  <div class="card"><BarList :bars="genreBars" /></div>

  <UnusedCopies />
</template>
