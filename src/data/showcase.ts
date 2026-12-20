// These are interactive proposals, with fictional inputs and no live integrations.
export const showcases = [
  {
    id: 'proposal',
    reference: ['営業の提案準備にAIを使う', 'https://openai.com/ja-JP/index/zenken/'],
    estimate: {
      label: '月の提案件数',
      unit: '件',
      step: 10,
      max: 600,
      count: 200,
      assumption: '1件の作成時間が90分から30分に短縮できた場合',
      minutes: 60,
    },
    theme: 'sales',
    label: '営業支援',
    title: '商談から提案・見積もりまでの自動化',
    scene: '法人営業',
    request: ['提案書づくりに、', '毎回90分かかる。'],
    headline: ['商談の録音から、', '提案書と見積書を。'],
    intro: [
      'お客様の要望をAIが聞き取り、',
      '自社の商品資料と価格表をもとに',
      '提案書と見積書を下書きします。',
    ],
    problem: '次の商談に出ている間に、下書きが届きます。',
    build:
      'AIが商談の録音と自社の価格表から提案書と見積書を下書きします。担当者が承認すると、商談内容と次の連絡日を顧客台帳にも記録します。',
    measure: '過去の商談で金額の間違いを調べ、営業担当が修正してお客様に送るまでの時間を比べます。',
    factors: '提案書の種類、顧客別の値引きルール、録音ツールや顧客管理システムとの連携',
    ask: '商談の記録方法、提案書の書式、今お使いの営業支援ツール',
    action: '営業の自動化を相談する',
    message:
      '商談の内容から提案書と見積書を作り、顧客管理システムにも記録したいです。今使っている書式で試す場合の費用と期間を教えてください。',
  },
  {
    id: 'orders',
    reference: ['FAXの受注票を読み取る', 'https://dx-suite.com/casestudy/other/uservoice2/'],
    estimate: {
      label: '月の注文数',
      unit: '件',
      step: 100,
      max: 10000,
      count: 3000,
      assumption: '1件の入力と確認が7分から2分に短縮できた場合',
      minutes: 5,
    },
    theme: 'operations',
    label: '受発注',
    title: '注文書の読み取りと受注・出荷管理',
    scene: 'メーカー・卸売',
    request: ['注文の入力だけで、', '午前中が終わる。'],
    headline: ['注文書を受け取ったら、', '出荷の準備まで。'],
    intro: [
      'メールやFAXの注文書をAIが読み、',
      '品番・単価・在庫をまとめて照合。',
      '確認が必要な明細を担当者に知らせます。',
    ],
    problem: '欠品や単価違いを、出荷前に見つけます。',
    build:
      'AIがメールやFAXの注文書を読み取り、取引先別の単価と在庫を照合します。確定した注文は販売管理システムに登録し、倉庫に出荷を依頼します。',
    measure:
      '過去の注文書を実際の出荷記録と照合し、誤りを見逃した件数と、担当者の確認にかかった時間を測ります。',
    factors: '注文書の書式、取引先ごとの商品コード、販売管理・倉庫システムとの連携',
    ask: '月の注文件数、受注方法、販売管理や倉庫でお使いのソフト',
    action: '受発注の自動化を相談する',
    message:
      '注文書の入力から在庫確認、出荷指示までを自動化したいです。まず取引先を絞って試す場合と、全社に導入する場合の費用を相談したいです。',
  },
  {
    id: 'coach',
    reference: [
      '新人研修にAIとの対話練習を取り入れる',
      'https://exawizards.com/exabase/roleplay/case/001/',
    ],
    estimate: {
      label: '有料契約数',
      unit: '社',
      step: 1,
      max: 100,
      count: 30,
      assumption: '1社あたり月額5万円で販売した場合。運営費を引く前の売上です。',
      monthlyFee: 50000,
    },
    theme: 'product',
    label: '新サービス',
    title: '法人向けAI営業研修サービスの共同開発',
    scene: '新規事業・プロダクト開発',
    request: ['研修が終わった後も、', '練習の場を提供したい。'],
    headline: ['自社の営業研修を、', '月額制のアプリに。'],
    intro: [
      '受講者はAIを相手に商談を練習。',
      '講師が教えてきたポイントに沿って、',
      '話し方の改善案をその場で返します。',
    ],
    problem: '研修後も練習を続けられるアプリを企業に販売。',
    build:
      'お客様役のAIが、御社の教材に沿って営業トークの改善点を伝えます。企業別の成績管理と月額決済も組み込み、御社のブランドで販売できます。',
    measure:
      '協力企業に試作品を使ってもらい、研修後も練習を続ける人の割合と、企業が支払いたい月額料金を確かめます。',
    factors: '音声対話の有無、採点項目、企業ごとの教材・権限管理、決済方法',
    ask: 'サービスを提供したい相手、今ある教材やノウハウ、販売方法',
    action: '新サービスの開発を相談する',
    message:
      '自社のノウハウを使った月額サービスを始めたいです。試作品をお客様に試してもらう段階から、料金設計や販売開始まで一緒に進められますか？',
  },
] as const;

export type Showcase = (typeof showcases)[number];
export const findShowcase = (id?: string | null) => showcases.find((item) => item.id === id);
