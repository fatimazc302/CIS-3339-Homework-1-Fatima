<script setup>
import { RouterLink } from 'vue-router';

// Sibling routes, so each link is only "active" on its own page.
// RouterLink also sets aria-current="page" on the current link.
const links = [
  { to: { name: 'home' }, label: 'Dashboard' },
  { to: { name: 'students' }, label: 'Students' },
  { to: { name: 'courses' }, label: 'Courses' },
  { to: { name: 'enrollments' }, label: 'Enrollments' },
];
</script>

<template>
  <header class="site-header">
    <div class="container header-inner">
      <RouterLink :to="{ name: 'home' }" class="brand">
        <img src="/favicon.svg" alt="" width="32" height="32" class="brand-logo" />
        <span>Student Management</span>
      </RouterLink>
      <nav aria-label="Main">
        <ul class="nav-list">
          <li v-for="link in links" :key="link.label">
            <RouterLink :to="link.to" class="nav-link">{{ link.label }}</RouterLink>
          </li>
        </ul>
      </nav>
    </div>
  </header>
</template>
