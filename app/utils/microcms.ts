import { createClient, type MicroCMSImage, type MicroCMSListContent } from 'microcms-js-sdk';

/** microCMS の blogs API のスキーマ (管理画面の API スキーマと合わせる) */
export type Category = MicroCMSListContent & { name: string };

export type Blog = MicroCMSListContent & {
  title: string;
  content: string; // リッチエディタ (HTML)
  description?: string;
  eyecatch?: MicroCMSImage;
  category?: Category;
};

/** ビルド時(サーバー側)専用。クライアントでは API キーを持たない。 */
export function useMicroCMS() {
  if (import.meta.client) {
    throw new Error('microCMS client is server-only');
  }
  const config = useRuntimeConfig();
  return createClient({
    serviceDomain: config.microcmsServiceDomain,
    apiKey: config.microcmsApiKey,
  });
}

export function formatDate(iso?: string) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('ja-JP', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}
