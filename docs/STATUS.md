# STATUS

最終更新: 2026-12-07

## 状態

| 項目 | 状態 | 備考 |
|---|---|---|
| ホストゾーン `blog.kurod.net` | ✅ デプロイ済 | `BlogDnsStack` / Zone `Z0422369JYXU2F1D1NI0` / admin-TechBlog us-east-1 |
| NS 委任 (`kurod.net` → `blog.kurod.net`) | ✅ 済 | admin-Root のゾーンに NS 追加。8.8.8.8 で確認 |
| CDK bootstrap (admin-TechBlog us-east-1) | ✅ 済 | |
| Nuxt アプリ | ✅ 公開中 | https://blog.kurod.net 一覧・記事・404 を確認 (microCMS ブログテンプレートのサンプル記事) |
| GitHub Actions デプロイ | ✅ 成功 (workflow_dispatch) | OIDC は immutable subject 形式で照合 |
| GitHub リポジトリ `kurod-57/blog` | ✅ public (2026-12-07) | 切替前に履歴の秘密情報スキャン済 |
| `BlogSiteStack` (ACM/S3/CloudFront/OIDC) | ✅ デプロイ済 (2026-12-07) | Distribution `E1IPIGZGBZNX14`。HTTPS 応答あり (バケット空のため 403) |
| GitHub Secrets / Variables | ✅ 設定済 | |
| microCMS API | ✅ ブログテンプレート (`blogs` / `categories`) | |
| microCMS Webhook | ✅ 動作確認済 (2026-12-07) | 記事公開 → repository_dispatch → デプロイ成功。4 記事公開中 |
| 記事本文 | 🟡 | Markdown を貼った記事は見出し・リストが段落のまま。リッチエディタで書き直す (ユーザー) |
| public 化 | ⬜ | 初回デプロイ確認後 |

| カード表示 + サイドバー (カテゴリ/月別件数・絞り込みページ) | ✅ 実装・ローカル確認済 (2026-12-07) | デスクトップ/モバイル/ダーク、404 を確認 |
| ブログ名「kurodの技術メモ」/ RSS / sitemap / robots.txt | ✅ (2026-12-07) | |
| OGP 画像 | ✅ (2026-12-07) | 記事ごと + default |

## 残タスク

- [x] 初回コミット & push (Claude)
- [x] `BlogSiteStack` デプロイ (Claude)
- [x] Variables `AWS_ROLE_ARN` / `S3_BUCKET` / `CF_DISTRIBUTION_ID` を登録 (Claude)
- [x] microCMS の `blogs` API スキーマを確認・コードと合わせる (ブログテンプレートで一致)
- [x] Secrets `MICROCMS_SERVICE_DOMAIN` / `MICROCMS_API_KEY` を登録 (ユーザー)
- [x] microCMS Webhook (GitHub Actions 連携, イベント名 `microcms-publish`) を設定 (ユーザー)
- [x] Webhook 経由のデプロイ確認 (Claude)
- [ ] `categories` API にも同じ Webhook を設定 (ユーザー)
- [ ] Markdown を貼った記事をリッチエディタで書き直す (ユーザー)
- [x] 過去の Actions 実行ログ (アカウント ID 入り 4 件) を削除 (2026-12-07, ユーザー判断)
- [x] 初回デプロイ確認・https://blog.kurod.net 表示確認 (Claude)
- [x] リポジトリを public に変更 (ユーザー判断)

## 将来

- 下書きプレビュー (microCMS 画面プレビュー)
- Google Search Console に sitemap 登録 (ユーザー)
- タグ、ページネーション (記事数が増えたら)
