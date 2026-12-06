<script setup lang="ts">
const route = useRoute();
const id = route.params.id as string;
const config = useRuntimeConfig();

const { posts, categories } = await usePosts();
const category = computed(() => categories.value.find((c) => c.id === id));
const filtered = computed(() => posts.value.filter((p) => p.category?.id === id));

if (!category.value) {
  throw createError({ statusCode: 404, statusMessage: 'Not Found', fatal: true });
}

useSeoMeta({
  title: () => `${category.value?.name} の記事 | ${config.public.siteName}`,
});
</script>

<template>
  <section>
    <h1 class="list-heading">
      カテゴリ: {{ category?.name }} <span class="count">{{ filtered.length }}</span>
    </h1>
    <PostGrid :posts="filtered" />
  </section>
</template>
