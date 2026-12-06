# kurodの技術メモ (blog.kurod.net)

個人の技術ブログ。Jamstack 構成。

- フロント: Nuxt 4 (`nuxt generate` で完全静的出力)
- コンテンツ: microCMS (`blogs` API)
- 配信: AWS (S3 非公開 + CloudFront OAC + ACM + Route 53) / アカウント `admin-TechBlog`
- CI/CD: GitHub Actions (microCMS Webhook → `repository_dispatch` → build → S3 sync → CloudFront invalidation)
- IaC: AWS CDK (TypeScript) / `infra/`

```
microCMS (公開) ──Webhook──▶ GitHub Actions ──OIDC──▶ AWS
                              npm run generate        S3 ◀── CloudFront ◀── blog.kurod.net
```

## ディレクトリ

| パス | 内容 |
|---|---|
| `app/` | Nuxt アプリ (pages / utils / assets) |
| `nuxt.config.ts` | 静的出力設定、全記事のプリレンダー |
| `.github/workflows/deploy.yml` | ビルド & デプロイ |
| `infra/` | CDK (`BlogDnsStack`, `BlogSiteStack`) |
| `docs/STATUS.md` | 進捗・残タスク |
| `DECISIONS.md` | 設計判断の記録 |

## ローカル開発

```powershell
copy .env.example .env   # MICROCMS_SERVICE_DOMAIN / MICROCMS_API_KEY を記入
npm install
npm run dev              # http://localhost:3000
npm run generate         # .output/public に静的出力
npm run typecheck        # vue-tsc
.\scripts\preview.ps1 -Generate   # generate して CloudFront と同じ挙動で http://localhost:4173 配信
```

## ページ構成

| URL | 内容 |
|---|---|
| `/` | 全記事 (カード) |
| `/posts/{id}` | 記事詳細 |
| `/categories/{categoryId}` | カテゴリ別一覧 |
| `/archives/{YYYY-MM}` | 公開月別一覧 (JST) |
| `/feed.xml` | RSS 2.0 (最新 20 件)。`server/routes/feed.xml.ts` |
| `/sitemap.xml` | トップ・記事・カテゴリ・月別。`server/routes/sitemap.xml.ts` |
| `/robots.txt` | `public/robots.txt` (sitemap を指す) |
| `/ogp/default.png` | トップ・一覧ページの OGP 画像 |
| `/ogp/{id}.png` | アイキャッチの無い記事の OGP 画像 (アイキャッチありは画像を 1200x630 に切り抜いて使用) |

OGP 画像は `npm run generate` の最後に `scripts/og-images.mjs` が生成する (satori + resvg、フォントは Noto Sans JP / OFL)。

サイト名・説明・URL は `nuxt.config.ts` の `siteName` / `siteDescription` / `siteUrl`。

サイドバー (全ページ): カテゴリ別件数、年→月のアーカイブ件数。絞り込みはすべてビルド時に静的ページとして生成 (サイドバーのリンクをクローラが辿る)。

## インフラ

```powershell
cd infra
npm install
npx cdk diff   --profile admin-TechBlog
npx cdk deploy --all --profile admin-TechBlog
```

`cdk.json` の context: `domainName` (= `blog.kurod.net`), `githubRepo` (= `kurod-57/blog`)。
アカウント ID はコードに書かず、`--profile` から解決する。

## GitHub 設定

| 種類 | 名前 | 値 |
|---|---|---|
| Secret | `MICROCMS_SERVICE_DOMAIN` | microCMS サービス ID |
| Secret | `MICROCMS_API_KEY` | microCMS API キー (GET のみ) |
| Secret | `AWS_ROLE_ARN` | `BlogSiteStack.DeployRoleArn` (アカウント ID をログでマスクするため Secret) |
| Variable | `S3_BUCKET` | `BlogSiteStack.BucketName` |
| Variable | `CF_DISTRIBUTION_ID` | `BlogSiteStack.DistributionId` |

## microCMS Webhook

API 設定 → Webhook → **GitHub Actions** を追加
- リポジトリ: `kurod-57/blog`
- トリガーイベント名: `microcms-publish`
- GitHub トークン: `kurod-57/blog` のみ・Contents: Read and write の fine-grained PAT
- 通知タイミング: 公開時・公開終了時・公開中コンテンツの更新時
