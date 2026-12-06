<script setup lang="ts">
import type { Blog } from '~/utils/microcms';

const route = useRoute();
const id = route.params.id as string;
const config = useRuntimeConfig();

const { data: post } = await useAsyncData(`post-${id}`, () =>
  useMicroCMS().getListDetail<Blog>({ endpoint: 'blogs', contentId: id }),
);

if (!post.value) {
  throw createError({ statusCode: 404, statusMessage: 'Not Found', fatal: true });
}

useSeoMeta({
  title: () => `${post.value?.title} | ${config.public.siteName}`,
  description: () => post.value?.description,
  ogTitle: () => post.value?.title,
  ogDescription: () => post.value?.description,
  ogType: 'article',
  ogUrl: `${config.public.siteUrl}/posts/${id}`,
  ogImage: () => post.value?.eyecatch?.url,
  twitterCard: 'summary_large_image',
});
</script>

<template>
  <article v-if="post" class="post">
    <h1>{{ post.title }}</h1>
    <p class="meta">
      <time :datetime="post.publishedAt">{{ formatDate(post.publishedAt) }}</time>
      <span v-if="post.category"> · {{ post.category.name }}</span>
    </p>
    <img
      v-if="post.eyecatch"
      :src="`${post.eyecatch.url}?w=1200&fm=webp`"
      :alt="post.title"
      :width="post.eyecatch.width"
      :height="post.eyecatch.height"
      class="eyecatch"
    />
    <!-- microCMS のリッチエディタ出力 (自分で書いた信頼できる HTML) -->
    <div class="post-body" v-html="post.content" />
    <p><NuxtLink to="/">← 記事一覧へ</NuxtLink></p>
  </article>
</template>
