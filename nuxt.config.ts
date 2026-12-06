import { createClient } from 'microcms-js-sdk';

const siteUrl = 'https://blog.kurod.net';
const siteName = 'kurodの技術メモ';
const siteDescription = 'kurod の技術メモ。設計、AI、クラウドなど。';

export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: true },

  // 完全静的出力 (nuxt generate)
  ssr: true,
  nitro: {
    prerender: {
      crawlLinks: true,
      // feed.xml / sitemap.xml は server/routes のサーバールート。ページからリンクされないので明示する
      routes: ['/', '/feed.xml', '/sitemap.xml'],
      failOnError: true,
    },
    hooks: {
      // 全記事の詳細ページを確実にプリレンダーする (リンク巡回だけに頼らない)
      // nuxt generate のプリレンダー時のみ呼ばれる
      async 'prerender:routes'(routes) {
        const serviceDomain = process.env.MICROCMS_SERVICE_DOMAIN;
        const apiKey = process.env.MICROCMS_API_KEY;
        if (!serviceDomain || !apiKey) {
          throw new Error('MICROCMS_SERVICE_DOMAIN / MICROCMS_API_KEY が未設定です');
        }
        const client = createClient({ serviceDomain, apiKey });
        const ids = await client.getAllContentIds({ endpoint: 'blogs' });
        for (const id of ids) routes.add(`/posts/${id}`);
      },
    },
  },

  // API キーはビルド時(サーバー側)だけで使う。public に入れないこと。
  runtimeConfig: {
    microcmsServiceDomain: process.env.MICROCMS_SERVICE_DOMAIN ?? '',
    microcmsApiKey: process.env.MICROCMS_API_KEY ?? '',
    public: {
      siteUrl,
      siteName,
      siteDescription,
    },
  },

  app: {
    head: {
      htmlAttrs: { lang: 'ja' },
      title: siteName,
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: siteDescription },
        { property: 'og:site_name', content: siteName },
      ],
      link: [
        { rel: 'alternate', type: 'application/rss+xml', title: siteName, href: `${siteUrl}/feed.xml` },
      ],
    },
  },

  css: ['~/assets/main.css'],
});
