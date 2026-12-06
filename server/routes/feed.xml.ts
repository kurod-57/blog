// RSS 2.0 (最新 20 件)。nuxt generate 時にプリレンダーされ /feed.xml として出力される。
const LIMIT = 20;

export default defineEventHandler(async (event) => {
  const { public: site } = useRuntimeConfig();
  const { contents: posts } = await microcms().getList<FeedPost>({
    endpoint: 'blogs',
    queries: {
      limit: LIMIT,
      orders: '-publishedAt',
      fields: 'id,title,description,content,publishedAt,revisedAt,category.name',
    },
  });

  const items = posts
    .map((p) => {
      const url = `${site.siteUrl}/posts/${p.id}`;
      const summary = p.description || excerpt(p.content, 160);
      return [
        '    <item>',
        `      <title>${escapeXml(p.title)}</title>`,
        `      <link>${url}</link>`,
        `      <guid isPermaLink="true">${url}</guid>`,
        p.publishedAt ? `      <pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>` : '',
        p.category ? `      <category>${escapeXml(p.category.name)}</category>` : '',
        `      <description>${escapeXml(summary)}</description>`,
        '    </item>',
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n');

  const lastBuild = posts[0]?.revisedAt ?? posts[0]?.publishedAt ?? new Date().toISOString();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(site.siteName)}</title>
    <link>${site.siteUrl}/</link>
    <description>${escapeXml(site.siteDescription)}</description>
    <language>ja</language>
    <lastBuildDate>${new Date(lastBuild).toUTCString()}</lastBuildDate>
    <atom:link href="${site.siteUrl}/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  setHeader(event, 'content-type', 'application/rss+xml; charset=utf-8');
  return xml;
});
