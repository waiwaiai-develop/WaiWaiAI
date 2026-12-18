import { businessName, type Proposal } from './proposals';

interface CaseStudy {
  id: string;
  plan: Proposal['id'];
  project: string;
  flow: string;
  request: string;
  title: string;
  client: string;
  problem: string;
  solution: string;
  category: string;
  results: {
    iconName: 'Clock' | 'TrendingUp' | 'CheckCircle2';
    label: string;
    value: string;
    desc: string;
  }[];
  tags: string[];
}

export const casesData: CaseStudy[] = [
  {
    id: 'salon',
    plan: 'product',
    project: '美容サロンのAI接客システム',
    flow: '前回の施術記録を開き、お客様と美容師が同じ画面で髪色を試しながら、今回の仕上がりを決めます。',
    request:
      '美容サロン向けのAI開発を拝見しました。自社のお客様に提供するAI機能の企画・開発について相談したいです。',
    category: businessName,
    title: '染める前に、画面で髪色を試せます',
    client: '自社プロダクト開発｜美容サロン向け',
    problem:
      '同じ「明るめの茶色」でも、お客様と美容師が思い浮かべる色は少しずつ違います。',
    solution:
      'そこで、前回の施術記録を見ながら、いくつもの髪色を画面で試せる接客ツールを開発しました。店舗ごとに顧客情報を管理でき、御社のブランドでも提供できます。',
    results: [
      {
        iconName: 'CheckCircle2',
        label: '開発範囲',
        value: '企画から実装',
        desc: '画面設計・AI連携・運用設計',
      },
      {
        iconName: 'CheckCircle2',
        label: '提供形態',
        value: 'OEM提供',
        desc: '他社ブランドでの展開に対応',
      },
    ],
    tags: ['AIカウンセリング', '画像処理', '店舗別の管理'],
  },
];
