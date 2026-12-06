import type { Blog } from '~/utils/microcms';

/** 一覧・サイドバー用の記事サマリ (本文は含めない) */
export type PostSummary = Pick<Blog, 'id' | 'title' | 'description' | 'publishedAt' | 'eyecatch' | 'category'>;

export type CategoryCount = { id: string; name: string; count: number };
export type MonthCount = { key: string; label: string; count: number };

const SUMMARY_FIELDS = 'id,title,description,publishedAt,eyecatch,category.id,category.name';

// プリレンダーは 1 プロセスで全ページを生成するので、ビルド中は 1 回だけ API を呼ぶ
let summariesCache: Promise<PostSummary[]> | null = null;

function fetchSummaries(): Promise<PostSummary[]> {
  summariesCache ??= useMicroCMS()
    .getAllContents<PostSummary>({
      endpoint: 'blogs',
      queries: { fields: SUMMARY_FIELDS, orders: '-publishedAt' },
    })
    .catch((e) => {
      summariesCache = null;
      throw e;
    });
  return summariesCache;
}

/** 公開日 (日本時間) の "YYYY-MM" */
export function monthKey(iso?: string): string {
  if (!iso) return '';
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(new Date(iso));
  const y = parts.find((p) => p.type === 'year')?.value;
  const m = parts.find((p) => p.type === 'month')?.value;
  return `${y}-${m}`;
}

export function monthLabel(key: string): string {
  const [y, m] = key.split('-');
  return `${y}年${Number(m)}月`;
}

/** 全記事サマリ + カテゴリ別件数 + 月別件数。全ページで同じキーを共有する。 */
export async function usePosts() {
  const { data } = await useAsyncData('post-summaries', async () => {
    const posts = await fetchSummaries();

    const categoryMap = new Map<string, CategoryCount>();
    const monthMap = new Map<string, number>();
    for (const p of posts) {
      if (p.category) {
        const c = categoryMap.get(p.category.id) ?? { id: p.category.id, name: p.category.name, count: 0 };
        c.count++;
        categoryMap.set(p.category.id, c);
      }
      const key = monthKey(p.publishedAt);
      if (key) monthMap.set(key, (monthMap.get(key) ?? 0) + 1);
    }

    const categories = [...categoryMap.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'ja'));
    const months = [...monthMap.entries()]
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([key, count]) => ({ key, label: monthLabel(key), count }));

    return { posts, categories, months };
  });

  const posts = computed(() => data.value?.posts ?? []);
  const categories = computed(() => data.value?.categories ?? []);
  const months = computed(() => data.value?.months ?? []);
  return { posts, categories, months };
}
