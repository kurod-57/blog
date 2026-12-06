# 設計判断 (DECISIONS)

「ユーザー判断」= ユーザーが選択したもの。

## 技術選定

| 日付 | 判断 | 理由 |
|---|---|---|
| 2026-11-29 | Jamstack + microCMS + GitHub Actions + AWS (ユーザー判断) | 要件 |
| 2026-11-29 | Nuxt 4 (`nuxt generate`) (ユーザー判断) | Vue で書きたい。Astro を推奨したが Nuxt を選択 |
| 2026-11-29 | IaC は AWS CDK (TypeScript) (ユーザー判断) | フロントと同じ TS。LocalCloudFunding と揃う |
| 2026-11-29 | S3 非公開 + CloudFront OAC | バケット直アクセスを防ぐ。存在しないキーは 403 になるので 403/404 → `/404.html` |
| 2026-11-29 | CloudFront Function で `/foo` → `/foo/index.html` | Nuxt generate はディレクトリ + index.html で出力するため |
| 2026-11-29 | GitHub → AWS は OIDC。ロールは `main` ブランチのみ信頼 | アクセスキーを置かない。`repository_dispatch` も default branch で実行され sub は `ref:refs/heads/main` |
| 2026-12-07 | OIDC の sub は immutable subject 形式 (`repo:kurod-57@91311735/blog@1485891426:ref:refs/heads/main`) を StringEquals で照合 | リポジトリで immutable subject が有効。旧形式 `repo:owner/name:...` では AssumeRole が拒否された。ID 入りなのでリポジトリ名の再利用によるなりすましも防げる |
| 2026-11-29 | Actions の job に `environment` を付けない | 付けると OIDC の sub が `environment:<name>` に変わり信頼条件と合わない |
| 2026-11-29 | 全記事 ID を `prerender:routes` フックで取得 | リンク巡回だけに頼ると一覧に出ない記事が漏れる |
| 2026-12-07 | 記事一覧はカード表示、サイドバーにカテゴリ別・月別件数 (ユーザー判断) | |
| 2026-12-07 | フィルタは JS ではなく静的ページ (`/categories/{id}`, `/archives/{YYYY-MM}`) | URL で共有・検索インデックス可能。静的ホスティングのまま。件数は全記事サマリから算出し API はビルド中 1 回 |
| 2026-12-07 | 月の集計は JST | publishedAt は UTC。日本時間の月初・月末で月がずれないように |
| 2026-12-07 | アイキャッチなしのカードはカテゴリ名 + カテゴリ ID から決めた色のグラデーション | タイトル頭文字だと「第」が並び見分けにくかった |
| 2026-12-07 | ブログ名「kurodの技術メモ」(ユーザー判断) | |
| 2026-12-07 | RSS 2.0 (`/feed.xml`, 最新 20 件, 本文は含めず概要のみ) と sitemap.xml を Nitro サーバールートで実装し generate 時にプリレンダー | モジュール追加なしで静的ファイルとして出力できる。概要は description、無ければ本文先頭 160 字 |
| 2026-12-07 | OGP 画像: アイキャッチありは microCMS 画像 API で 1200x630 切り抜き、なしはビルド時に satori + resvg で PNG 生成 (`scripts/og-images.mjs`)。一覧系は `ogp/default.png` | 外部サービス不要・静的配信のまま。nuxt-og-image より依存が少なく日本語フォント指定が確実。色はサイトのカードと同じカテゴリ色 |
| 2026-12-07 | 本文は microCMS のリッチエディタで書く。Markdown 変換は入れない (ユーザー判断) | Markdown を貼り付けた記事は段落のまま表示されたが、記事側をリッチエディタで書き直す方針に |
| 2026-11-29 | microCMS の API キーはビルド時のみ (runtimeConfig の private) | クライアントバンドルに含めない |

## ドメイン・アカウント

| 日付 | 判断 | 理由 |
|---|---|---|
| 2026-11-30 | `blog.kurod.net` (ユーザー判断) | |
| 2026-11-30 | ブログは `admin-TechBlog` アカウント。`kurod.net` (admin-Root) から NS 委任 | `apps.kurod.net` (admin-Apps) と同じ形。アカウント単位で分離 |
| 2026-11-30 | CDK スタックは両方 us-east-1 | ACM (CloudFront 用) が us-east-1 必須。Route 53 はグローバル。スタック間参照をシンプルに |
| 2026-11-30 | DnsStack と SiteStack を分割 | ACM の DNS 検証は委任完了後でないと通らないため 2 段階デプロイ |
| 2026-11-30 | ホストゾーンとバケットは RETAIN | 誤削除で NS 委任や記事データが消えないように |

## リポジトリ

| 日付 | 判断 | 理由 |
|---|---|---|
| 2026-12-07 | `kurod-57/blog`。最初は private、最終的に public (ユーザー判断) | 初回デプロイ確認後に公開 |
| 2026-12-07 | AWS アカウント ID をコードに書かない (`CDK_DEFAULT_ACCOUNT`) | public 化に備える |
| 2026-12-07 | `AWS_ROLE_ARN` は Variable ではなく Secret (ユーザー判断) | public リポジトリの Actions ログに ARN (アカウント ID) が出るため。Secret はマスクされる |
| 2026-12-07 | HTTPS + Git Credential Manager で push、コミット者は `kurod-57` / noreply (ユーザー判断) | LocalCloudFunding と同じ運用 |
