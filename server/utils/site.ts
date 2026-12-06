import { createClient, type MicroCMSListContent } from 'microcms-js-sdk';

/** feed.xml / sitemap.xml 用 (ビルド時のサーバールートでのみ使用) */
export type FeedPost = MicroCMSListContent & {
  title: string;
  description?: string;
  content?: string;
  category?: MicroCMSListContent & { name: string };
};

export function microcms() {
  const config = useRuntimeConfig();
  return createClient({
    serviceDomain: config.microcmsServiceDomain,
    apiKey: config.microcmsApiKey,
  });
}

export function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** HTML からタグを除いた先頭 n 文字 */
export function excerpt(html: string | undefined, n = 120): string {
  if (!html) return '';
  const text = html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > n ? `${text.slice(0, n)}…` : text;
}

/** 公開日 (日本時間) の "YYYY-MM" */
export function monthKeyJst(iso?: string): string {
  if (!iso) return '';
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(new Date(iso));
  return `${parts.find((p) => p.type === 'year')?.value}-${parts.find((p) => p.type === 'month')?.value}`;
}
