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

// アイキャッチがあれば 1200x630 に切り抜いて使い、無ければビルド時生成の OGP 画像 (scripts/og-images.mjs)
const ogImage = computed(() =>
  post.value?.eyecatch
    ? `${post.value.eyecatch.url}?w=1200&h=630&fit=crop&fm=png`
    : `${config.public.siteUrl}/ogp/${id}.png`,
);
const description = computed(
  () =>
    post.value?.description ||
    (post.value?.content ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120),
);

useSeoMeta({
  title: () => `${post.value?.title} | ${config.public.siteName}`,
  description,
  ogTitle: () => post.value?.title,
  ogDescription: description,
  ogType: 'article',
  ogUrl: `${config.public.siteUrl}/posts/${id}`,
  ogImage,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: () => post.value?.title,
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
