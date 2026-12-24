<template>
  <p class="empty"><slot /></p>
</template>

<style scoped>
.empty {
  padding: 1.5rem;
  color: var(--muted);
  text-align: center;
  border: 1px dashed var(--line);
  border-radius: 10px;
}
</style>
