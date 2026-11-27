<script setup>
import { RouterLink, useRoute } from 'vue-router';

const route = useRoute();
</script>

<template>
  <div class="page">
    <header class="page-header">
      <h1>Page not found</h1>
      <p class="page-lead">There is no page at <code>{{ route.fullPath }}</code>.</p>
    </header>
    <RouterLink :to="{ name: 'home' }" class="btn btn-primary">Go to the dashboard</RouterLink>
  </div>
</template>
