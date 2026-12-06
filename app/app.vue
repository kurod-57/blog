<script setup lang="ts">
const config = useRuntimeConfig();
</script>

<template>
  <div class="layout">
    <header class="site-header">
      <NuxtLink to="/" class="site-title">{{ config.public.siteName }}</NuxtLink>
    </header>
    <div class="layout-body">
      <main class="layout-main">
        <NuxtPage />
      </main>
      <AppSidebar />
    </div>
    <footer class="site-footer">
      <small>&copy; {{ new Date().getFullYear() }} kurod</small>
    </footer>
  </div>
</template>
