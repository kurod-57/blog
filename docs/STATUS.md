# STATUS

最終更新: 2026-12-07

## 状態

| 項目 | 状態 | 備考 |
|---|---|---|
| ホストゾーン `blog.kurod.net` | ✅ デプロイ済 | `BlogDnsStack` / Zone `Z0422369JYXU2F1D1NI0` / admin-TechBlog us-east-1 |
| NS 委任 (`kurod.net` → `blog.kurod.net`) | ✅ 済 | admin-Root のゾーンに NS 追加。8.8.8.8 で確認 |
| CDK bootstrap (admin-TechBlog us-east-1) | ✅ 済 | |
| Nuxt アプリ | 🟡 実装済・未検証 | バンドルは成功。microCMS 未接続のため generate は未完走 |
| GitHub リポジトリ `kurod-57/blog` | 🟡 private / 初回 push 済 | |
| `BlogSiteStack` (ACM/S3/CloudFront/OIDC) | ✅ デプロイ済 (2026-12-07) | Distribution `E1IPIGZGBZNX14`。HTTPS 応答あり (バケット空のため 403) |
| GitHub Secrets / Variables | ⬜ 未設定 | |
| microCMS API・Webhook | ⬜ 未確認 | |
| public 化 | ⬜ | 初回デプロイ確認後 |

## 残タスク

- [x] 初回コミット & push (Claude)
- [x] `BlogSiteStack` デプロイ (Claude)
- [ ] Variables `AWS_ROLE_ARN` / `S3_BUCKET` / `CF_DISTRIBUTION_ID` を登録 (Claude または ユーザー: gh 未ログインのため Web UI)
- [ ] microCMS の `blogs` API スキーマを確認・コードと合わせる (ユーザー → Claude)
- [ ] Secrets `MICROCMS_SERVICE_DOMAIN` / `MICROCMS_API_KEY` を登録 (ユーザー)
- [ ] microCMS Webhook (GitHub Actions 連携, イベント名 `microcms-publish`) を設定 (ユーザー)
- [ ] 初回デプロイ確認・https://blog.kurod.net 表示確認 (Claude)
- [ ] リポジトリを public に変更 (ユーザー判断のうえ)

## 将来

- 下書きプレビュー (microCMS 画面プレビュー)
- RSS / sitemap / OGP 画像
- カテゴリ・タグ一覧、ページネーション
