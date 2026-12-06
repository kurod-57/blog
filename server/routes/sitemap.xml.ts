// sitemap.xml。トップ・全記事・カテゴリ別・月別アーカイブ。
export default defineEventHandler(async (event) => {
  const { public: site } = useRuntimeConfig();
  const posts = await microcms().getAllContents<FeedPost>({
    endpoint: 'blogs',
    queries: { fields: 'id,publishedAt,updatedAt,revisedAt,category.id', orders: '-publishedAt' },
  });

  type Entry = { loc: string; lastmod?: string };
  const latest = (a?: string, b?: string) => (!a ? b : !b ? a : a > b ? a : b);
  const lastmodOf = (p: FeedPost) => p.revisedAt ?? p.publishedAt ?? p.updatedAt;

  const categories = new Map<string, string | undefined>();
  const months = new Map<string, string | undefined>();
  for (const p of posts) {
    const lm = lastmodOf(p);
    if (p.category?.id) categories.set(p.category.id, latest(categories.get(p.category.id), lm));
    const m = monthKeyJst(p.publishedAt);
    if (m) months.set(m, latest(months.get(m), lm));
  }

  const entries: Entry[] = [
    { loc: `${site.siteUrl}/`, lastmod: posts[0] ? lastmodOf(posts[0]) : undefined },
    ...posts.map((p) => ({ loc: `${site.siteUrl}/posts/${p.id}`, lastmod: lastmodOf(p) })),
    ...[...categories].map(([id, lastmod]) => ({ loc: `${site.siteUrl}/categories/${id}`, lastmod })),
    ...[...months].map(([m, lastmod]) => ({ loc: `${site.siteUrl}/archives/${m}`, lastmod })),
  ];

  const body = entries
    .map((e) =>
      [
        '  <url>',
        `    <loc>${escapeXml(e.loc)}</loc>`,
        e.lastmod ? `    <lastmod>${new Date(e.lastmod).toISOString()}</lastmod>` : '',
        '  </url>',
      ]
        .filter(Boolean)
        .join('\n'),
    )
    .join('\n');

  setHeader(event, 'content-type', 'application/xml; charset=utf-8');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;
});
