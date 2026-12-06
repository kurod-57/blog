// OGP 画像 (1200x630 PNG) を生成して .output/public/ogp/ に書き出す。
// `nuxt generate` の後に実行する (package.json の generate スクリプト)。
//  - ogp/default.png       : トップ・一覧ページ用
//  - ogp/{postId}.png      : アイキャッチの無い記事用 (アイキャッチがある記事はそれを使う)
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { createClient } from 'microcms-js-sdk';

const require = createRequire(import.meta.url);
const OUT_DIR = '.output/public/ogp';
const SITE_NAME = 'kurodの技術メモ';
const SITE_HOST = 'blog.kurod.net';
const W = 1200;
const H = 630;

if (existsSync('.env')) process.loadEnvFile('.env');
const { MICROCMS_SERVICE_DOMAIN: serviceDomain, MICROCMS_API_KEY: apiKey } = process.env;
if (!serviceDomain || !apiKey) throw new Error('MICROCMS_SERVICE_DOMAIN / MICROCMS_API_KEY が未設定です');

const fontDir = (w) => require.resolve(`@expo-google-fonts/noto-sans-jp/${w}/index.js`).replace(/index\.js$/, '');
const fonts = [
  { name: 'Noto Sans JP', weight: 400, style: 'normal', data: await readFile(join(fontDir('400Regular'), 'NotoSansJP_400Regular.ttf')) },
  { name: 'Noto Sans JP', weight: 700, style: 'normal', data: await readFile(join(fontDir('700Bold'), 'NotoSansJP_700Bold.ttf')) },
];

/** サイトのカード (PostCard.vue) と同じ: カテゴリ ID から色相を決める */
function hueOf(key) {
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % 360;
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('ja-JP', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' });
}

// satori 用の要素ヘルパー
const h = (type, style, children) => ({ type, props: { style, children } });

function titleSize(title) {
  const len = [...title].length;
  if (len <= 20) return 68;
  if (len <= 32) return 58;
  if (len <= 48) return 50;
  return 42;
}

function card({ title, category, date, hue }) {
  return h(
    'div',
    {
      width: W, height: H, display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: `linear-gradient(135deg, hsl(${hue}, 70%, 93%), hsl(${(hue + 40) % 360}, 70%, 84%))`,
      fontFamily: 'Noto Sans JP',
    },
    [
      h(
        'div',
        {
          // satori の width/height は content-box (padding を含まない)。
          // 外周 48px の余白を残すため padding (縦 56*2, 横 64*2) を差し引いて指定する
          width: W - 96 - 128, height: H - 96 - 112,
          display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          background: 'rgba(255,255,255,0.92)', borderRadius: 28, padding: '56px 64px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
        },
        [
          h('div', { display: 'flex', alignItems: 'center', gap: 16 }, [
            category
              ? h('div', {
                  fontSize: 26, fontWeight: 700, color: `hsl(${hue}, 45%, 30%)`,
                  background: `hsl(${hue}, 70%, 92%)`, padding: '6px 22px', borderRadius: 999,
                }, category)
              : h('div', { display: 'flex' }, []),
            date ? h('div', { fontSize: 26, color: '#656d76' }, date) : h('div', { display: 'flex' }, []),
          ]),
          h('div', {
            fontSize: titleSize(title), fontWeight: 700, color: '#1f2328', lineHeight: 1.35,
            display: 'flex', flexWrap: 'wrap', overflow: 'hidden', maxHeight: 340,
          }, title),
          h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center' }, [
            h('div', { fontSize: 32, fontWeight: 700, color: `hsl(${hue}, 45%, 30%)` }, SITE_NAME),
            h('div', { fontSize: 24, color: '#656d76' }, SITE_HOST),
          ]),
        ],
      ),
    ],
  );
}

function defaultCard() {
  const hue = 210;
  return h(
    'div',
    {
      width: W, height: H, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      background: `linear-gradient(135deg, hsl(${hue}, 70%, 93%), hsl(${hue + 40}, 70%, 84%))`,
      fontFamily: 'Noto Sans JP', gap: 20,
    },
    [
      h('div', { fontSize: 88, fontWeight: 700, color: '#1f2328' }, SITE_NAME),
      h('div', { fontSize: 32, color: '#4a5560' }, SITE_HOST),
    ],
  );
}

async function render(node) {
  const svg = await satori(node, { width: W, height: H, fonts });
  return new Resvg(svg, { fitTo: { mode: 'width', value: W } }).render().asPng();
}

const client = createClient({ serviceDomain, apiKey });
const posts = await client.getAllContents({
  endpoint: 'blogs',
  queries: { fields: 'id,title,publishedAt,eyecatch,category.id,category.name' },
});

await mkdir(OUT_DIR, { recursive: true });
await writeFile(join(OUT_DIR, 'default.png'), await render(defaultCard()));

let count = 0;
for (const p of posts) {
  if (p.eyecatch) continue;
  const png = await render(
    card({
      title: p.title,
      category: p.category?.name,
      date: p.publishedAt ? formatDate(p.publishedAt) : '',
      hue: hueOf(p.category?.id ?? 'none'),
    }),
  );
  await writeFile(join(OUT_DIR, `${p.id}.png`), png);
  count++;
}
console.log(`OGP images: default.png + ${count} post(s) -> ${OUT_DIR}`);
