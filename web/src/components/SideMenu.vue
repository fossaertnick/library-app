<script setup lang="ts">
const groups = [
  {
    title: 'Lending',
    links: [
      { to: '/desk', label: 'Desk' },
      { to: '/loans', label: 'Loans' },
      { to: '/holds', label: 'Holds' },
      { to: '/partner-loans', label: 'Other libraries' },
    ],
  },
  {
    title: 'Collection',
    links: [
      { to: '/books', label: 'Catalogue' },
      { to: '/authors', label: 'Authors' },
      { to: '/genres', label: 'Genres' },
      { to: '/shelves', label: 'Shelves' },
      { to: '/stocktakes', label: 'Shelf checks' },
      { to: '/lists', label: 'Reading lists' },
      { to: '/reviews', label: 'Reviews' },
    ],
  },
  {
    title: 'People',
    links: [
      { to: '/members', label: 'Members' },
      { to: '/fines', label: 'Fines' },
      { to: '/messages', label: 'Messages' },
      { to: '/events', label: 'Events' },
      { to: '/announcements', label: 'Announcements' },
    ],
  },
  {
    title: 'Buying',
    links: [
      { to: '/suggestions', label: 'Suggestions' },
      { to: '/orders', label: 'Orders' },
      { to: '/suppliers', label: 'Suppliers' },
    ],
  },
  {
    title: 'Library',
    links: [
      { to: '/reports', label: 'Reports' },
      { to: '/activity', label: 'Activity' },
      { to: '/opening-hours', label: 'Opening hours' },
      { to: '/settings', label: 'Settings' },
    ],
  },
];
</script>

<template>
  <nav class="menu">
    <RouterLink to="/" class="brand">📚 Riverside Library</RouterLink>
    <section v-for="group in groups" :key="group.title">
      <h2>{{ group.title }}</h2>
      <RouterLink v-for="link in group.links" :key="link.to" :to="link.to">{{ link.label }}</RouterLink>
    </section>
  </nav>
</template>

<style scoped>
.menu {
  padding: 1.2rem 0.8rem;
  color: #e7efee;
  background: #173f3d;
}

.brand {
  display: block;
  margin-bottom: 1rem;
  padding: 0 0.6rem;
  font-weight: 700;
}

h2 {
  margin: 1rem 0 0.2rem;
  padding: 0 0.6rem;
  font-size: 0.72rem;
  color: #9dbbb8;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

a {
  display: block;
  padding: 0.3rem 0.6rem;
  color: inherit;
  text-decoration: none;
  border-radius: 6px;
}

a:not(.brand):hover {
  background: rgb(255 255 255 / 8%);
}

a.router-link-active:not(.brand) {
  background: rgb(255 255 255 / 16%);
}
</style>
