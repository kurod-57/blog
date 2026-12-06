<script setup lang="ts">
import type { PostSummary } from '~/composables/usePosts';

const props = defineProps<{ post: PostSummary }>();

// アイキャッチが無いときのプレースホルダー: カテゴリごとに色を固定して見分けやすくする
const placeholder = computed(() => {
  const key = props.post.category?.id ?? 'none';
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return {
    label: props.post.category?.name ?? 'blog',
    hue: h % 360,
  };
});
</script>

<template>
  <article class="card">
    <NuxtLink :to="`/posts/${post.id}`" class="card-link">
      <div class="card-thumb">
        <img
          v-if="post.eyecatch"
          :src="`${post.eyecatch.url}?w=640&h=360&fit=crop&fm=webp`"
          alt=""
          loading="lazy"
          width="640"
          height="360"
        />
        <div v-else class="card-thumb-empty" :style="{ '--hue': placeholder.hue }" aria-hidden="true">
          {{ placeholder.label }}
        </div>
      </div>
      <div class="card-body">
        <h2 class="card-title">{{ post.title }}</h2>
        <p v-if="post.description" class="card-desc">{{ post.description }}</p>
      </div>
    </NuxtLink>
    <footer class="card-meta">
      <time :datetime="post.publishedAt">{{ formatDate(post.publishedAt) }}</time>
      <NuxtLink v-if="post.category" :to="`/categories/${post.category.id}`" class="chip">
        {{ post.category.name }}
      </NuxtLink>
    </footer>
  </article>
</template>
