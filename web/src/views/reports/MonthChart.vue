<script setup lang="ts">
import { computed } from 'vue';
import { month } from '../../lib/format';
import type { MonthReport } from '../../types/library';

const props = defineProps<{ months: MonthReport[] }>();
const highest = computed(() => Math.max(1, ...props.months.flatMap((m) => [m.loans, m.returns])));
const height = (value: number) => `${(value / highest.value) * 100}%`;
</script>

<template>
  <figure class="card">
    <div class="chart">
      <div v-for="row in months" :key="row.month" class="month">
        <div class="bars">
          <span class="loans" :style="{ height: height(row.loans) }" :title="`${row.loans} loans`"></span>
          <span class="returns" :style="{ height: height(row.returns) }" :title="`${row.returns} returns`"></span>
        </div>
        <span class="muted small">{{ month(row.month) }}</span>
      </div>
    </div>
    <figcaption class="small"><span class="key loans"></span> Loans <span class="key returns"></span> Returns</figcaption>
  </figure>
</template>

<style scoped>
figure {
  margin: 0;
}

.chart {
  display: flex;
  gap: 0.6rem;
  height: 180px;
}

.month {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
}

.bars {
  display: flex;
  flex: 1;
  align-items: flex-end;
  gap: 2px;
  width: 100%;
}

.bars span {
  flex: 1;
  border-radius: 3px 3px 0 0;
}

.loans {
  background: var(--accent);
}

.returns {
  background: #d9b26a;
}

.key {
  display: inline-block;
  width: 0.7rem;
  height: 0.7rem;
  margin-left: 0.6rem;
}
</style>
