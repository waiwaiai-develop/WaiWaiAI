import type { Metadata } from 'next';
import ServicesPageContent from '@/page-content/services/index';

const description =
  'プロダクト共同開発と業務効率化の提案例を、納品物、効果の測り方、個別見積もりの条件とともに紹介します。試作のサポート、Claude CodeのAI家庭教師、AIレスキューも承ります。';

export const metadata: Metadata = {
  title: 'サービス・料金 | プロダクト共同開発・業務効率化・個別指導',
  description,
  keywords: [
    'Claude Code 個別指導',
    'AI家庭教師',
    'AIレスキュー',
    '試作のサポート',
    'AIエージェント構築',
    'AIチャットボット開発',
    'RAG',
    'LLM',
    'Azure OpenAI',
    'フルスクラッチ開発',
    'Webシステム開発',
    'Next.js開発',
    'React開発',
    'RPA自動化',
    'DX推進',
    '業務自動化',
    'SaaS連携',
    'API連携',
    'AIコンサルティング',
    'ITコンサルティング',
    'DXコンサル',
    'IT投資',
    '社内AI',
    'カスタマーサポート自動化',
    'コスト削減',
    '業務効率化',
    '中小企業 AI導入',
    'AI活用 コンサルティング',
    'DX推進 中小企業',
    '中小企業向けAI',
  ],
  openGraph: {
    title: 'サービス・料金 | WaiWai AI',
    description,
    type: 'website',
  },
  alternates: {
    canonical: 'https://www.waiwaiai.com/services',
  },
};

// Service Schema for this page
const servicePageSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  serviceType: 'AI開発・ITコンサルティング',
  provider: {
    '@type': 'Organization',
    name: 'WaiWai AI 株式会社',
  },
  areaServed: {
    '@type': 'Country',
    name: '日本',
  },
  description,
};

export default function ServicesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(servicePageSchema),
        }}
      />
      <ServicesPageContent />
    </>
  );
}
