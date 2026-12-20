# WaiWai AI 公式サイト

2026年12月21日の公開版のソースです。Next.js、React、TypeScript を使用しています。

- [公式サイト](https://www.waiwaiai.com/)
- [営業・受発注・新サービスのデモ](https://www.waiwaiai.com/#demo)
- [ファイヤーダンス](https://www.waiwaiai.com/#fire)
- [ホヌの旅の全画面版](https://www.waiwaiai.com/voyage#fire)
- [ダンスだけを再利用する場合のHTMLとReactコンポーネント](https://github.com/waiwaiai-develop/WaiWaiAI/tree/fire-dance)

## 開発

Node.js 22 または 24 を使い、下記のコマンドで起動できます。

```sh
npm ci
npm run dev
```

テストは `node --test tests/*.test.cjs`、本番ビルドは `npm run build` で実行できます。外部サービスの認証情報や本番設定は含めていません。フォーム送信や予約のテストでは各APIをモックしてください。

## 主なコード

- [トップページ](src/components/studio/Studio.tsx)
- [ホヌと海のスクロール演出](src/components/studio)
- [海の旅](src/components/voyage)
- [ファイヤーダンスと炎の描画](src/components/fire)
- [開発例と投資回収シミュレーション](src/components/business)
- [背景画像](public/voyage)

`site-hawaii` は公開用ソースのスナップショットです。以前の作業履歴と社内用ファイルは含みません。
