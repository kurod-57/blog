<script setup lang="ts">
const route = useRoute();
const key = route.params.month as string;
const config = useRuntimeConfig();

const { posts } = await usePosts();
const filtered = computed(() => posts.value.filter((p) => monthKey(p.publishedAt) === key));

if (!/^\d{4}-\d{2}$/.test(key) || !filtered.value.length) {
  throw createError({ statusCode: 404, statusMessage: 'Not Found', fatal: true });
}

const label = monthLabel(key);
useSeoMeta({ title: `${label} の記事 | ${config.public.siteName}` });
</script>

<template>
  <section>
    <h1 class="list-heading">
      {{ label }} の記事 <span class="count">{{ filtered.length }}</span>
    </h1>
    <PostGrid :posts="filtered" />
  </section>
</template>
