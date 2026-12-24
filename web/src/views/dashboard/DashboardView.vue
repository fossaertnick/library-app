<script setup lang="ts">
import { computed } from 'vue';
import { libraryApi } from '../../api/library';
import ErrorMessage from '../../components/ErrorMessage.vue';
import PageHeader from '../../components/PageHeader.vue';
import { useLoad } from '../../composables/useLoad';
import { day } from '../../lib/format';
import NewsList from './NewsList.vue';
import StatTile from './StatTile.vue';

const { data, loadError } = useLoad(libraryApi.dashboard);

// The things that wait for somebody of the staff; what is at zero stays away
const tasks = computed(() => {
  const d = data.value;
  if (!d) return [];
  return [
    { count: d.late, text: 'Late loans', to: '/loans?late=1' },
    { count: d.readyHolds, text: 'Books to collect at the desk', to: '/holds' },
    { count: d.pendingReviews, text: 'Reviews to read', to: '/reviews' },
    { count: d.openSuggestions, text: 'Suggestions to answer', to: '/suggestions' },
    { count: d.openOrders, text: 'Orders on their way', to: '/orders' },
    { count: d.expiringMembers, text: 'Memberships that end within 30 days', to: '/members' },
  ].filter((task) => task.count > 0);
});
</script>

<template>
  <ErrorMessage :message="loadError" />
  <template v-if="data">
    <PageHeader :title="data.libraryName" :subtitle="`${day(data.date)}${data.isClosed ? ' · closed today' : ''}`">
      <RouterLink to="/desk" class="button primary">Open the desk</RouterLink>
    </PageHeader>

    <div class="tiles">
      <StatTile label="Lent today" :value="data.lentToday" />
      <StatTile label="Returned today" :value="data.returnedToday" />
      <StatTile label="Books on loan" :value="data.openLoans" />
      <StatTile label="Due today" :value="data.dueToday" />
      <StatTile label="Late" :value="data.late" :alert="data.late > 0" />
    </div>

    <div class="columns">
      <section>
        <h2>To do</h2>
        <ul class="plain card">
          <li v-for="task in tasks" :key="task.to">
            <RouterLink :to="task.to">{{ task.text }}: <strong>{{ task.count }}</strong></RouterLink>
          </li>
          <li v-if="tasks.length === 0" class="muted">Everything is done.</li>
        </ul>

        <h2>Next events</h2>
        <ul class="plain card">
          <li v-for="event in data.nextEvents" :key="event.id">
            <RouterLink :to="`/events/${event.id}`">{{ event.title }}</RouterLink>
            <span class="muted small"> {{ day(event.date) }}, {{ event.start }} · {{ event.registeredCount }}/{{ event.capacity }}</span>
          </li>
          <li v-if="data.nextEvents.length === 0" class="muted">No events planned.</li>
        </ul>
      </section>
      <NewsList :announcements="data.announcements" />
    </div>
  </template>
</template>

<style scoped>
.tiles {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 1rem;
}

.columns {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 0 2rem;
}

li {
  padding: 0.3rem 0;
}
</style>
