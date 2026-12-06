<script setup lang="ts">
const { posts, categories, months } = await usePosts();
const route = useRoute();

const isActive = (path: string) => route.path === path || route.path === `${path}/`;

// 年ごとにまとめる (新しい年が上)
const years = computed(() => {
  const map = new Map<string, typeof months.value>();
  for (const m of months.value) {
    const y = m.key.slice(0, 4);
    map.set(y, [...(map.get(y) ?? []), m]);
  }
  return [...map.entries()].map(([year, items]) => ({
    year,
    count: items.reduce((s, i) => s + i.count, 0),
    items,
  }));
});
</script>

<template>
  <aside class="sidebar" aria-label="記事の絞り込み">
    <section class="side-section">
      <h2 class="side-title">カテゴリ</h2>
      <ul class="side-list">
        <li>
          <NuxtLink to="/" :class="{ active: isActive('/') }">
            <span>すべて</span><span class="count">{{ posts.length }}</span>
          </NuxtLink>
        </li>
        <li v-for="c in categories" :key="c.id">
          <NuxtLink :to="`/categories/${c.id}`" :class="{ active: isActive(`/categories/${c.id}`) }">
            <span>{{ c.name }}</span><span class="count">{{ c.count }}</span>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <section v-if="years.length" class="side-section">
      <h2 class="side-title">アーカイブ</h2>
      <div v-for="(y, i) in years" :key="y.year" class="side-year">
        <details :open="i === 0 || y.items.some((m) => isActive(`/archives/${m.key}`))">
          <summary>
            <span>{{ y.year }}年</span><span class="count">{{ y.count }}</span>
          </summary>
          <ul class="side-list">
            <li v-for="m in y.items" :key="m.key">
              <NuxtLink :to="`/archives/${m.key}`" :class="{ active: isActive(`/archives/${m.key}`) }">
                <span>{{ Number(m.key.slice(5)) }}月</span><span class="count">{{ m.count }}</span>
              </NuxtLink>
            </li>
          </ul>
        </details>
      </div>
    </section>
  </aside>
</template>
