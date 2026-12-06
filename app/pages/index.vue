<script setup lang="ts">
const { posts } = await usePosts();
</script>

<template>
  <section>
    <h1 class="list-heading">新着記事</h1>
    <PostGrid :posts="posts" />
  </section>
</template>
