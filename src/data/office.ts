// Scripted examples, separate from the internal office and from live integrations.
export const officeCases = [
  {
    id: 'office-line',
    channel: 'LINE',
    role: '受注担当',
    portrait: 1,
    request: '金曜までに白いマグカップを80箱、出荷できる？',
    reply:
      '出荷できます。東京に60箱、大阪に30箱あります。東京から60箱、大阪から20箱で手配しますか？',
    detail: '出荷案を確認する',
    note: '東京倉庫　60箱 → 残り0箱\n大阪倉庫　20箱 → 残り10箱',
    boundary: '担当者が承認すると、倉庫に出荷指示を送ります。',
    cta: 'LINEとの連携を相談する',
    message:
      'LINE公式アカウントから在庫を確認し、承認後に出荷を指示できるようにしたいです。今の販売管理ソフトと連携できますか？',
  },
  {
    id: 'office-works',
    channel: 'LINE WORKS',
    role: '営業サポート',
    portrait: 0,
    request: '今日の商談、来月から3店舗で試すことになった。金曜に見積もりを送る。日報にして。',
    reply: '日報の下書きを作りました。金曜の見積もり送付も、次にやることに入れました。',
    detail: '日報の下書きを見る',
    note: '商談結果　来月から3店舗で試験導入\n次の対応　金曜までに見積書を送付',
    boundary: '営業担当が内容を確認すると、日報と顧客台帳の両方に記録します。',
    cta: 'LINE WORKS連携を相談する',
    message:
      'LINE WORKSで送った商談メモを日報にまとめ、顧客台帳にも記録したいです。営業担当が使い続けられる手順から相談したいです。',
  },
  {
    id: 'office-dev',
    channel: 'Slack',
    role: '開発担当',
    portrait: 6,
    request: '受注一覧で、まだ出荷していない注文だけを見られるようにして。',
    reply: '「未出荷のみ」の絞り込みを追加しました。テストが通ったので、確認用の画面で試せます。',
    detail: '確認用の画面を試す',
    boundary: '修正案の作成とテストまで自動で進みます。本番への反映は人が承認します。',
    cta: '開発の自動化を相談する',
    message:
      'Slackに書いた改修依頼から、コードの修正、テスト、確認用の画面の準備までを自動化したいです。既存の開発環境でも始められますか？',
  },
] as const;

export const officeDesign = {
  id: 'office-design',
  message:
    '自社向けのAIオフィスを作りたいです。部屋や社員のデザイン、担当する業務をどこまで変えられるか、費用とあわせて教えてください。',
};
export const officeSupport = {
  id: 'office-support',
  message:
    'すでにAIを導入しましたが、現場であまり使われていません。今の業務のどこで使えるか、導入後の支援を含めて相談したいです。',
};
