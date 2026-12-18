import type { Metadata } from 'next';
import Hero from '@/components/Hero';

export const metadata: Metadata = {
  title: '会社概要・企業情報',
  description:
    'WaiWai AI 株式会社は東京・渋谷のシステム開発会社です。新サービスの開発や社内業務の自動化について、代表の久保田が直接ご相談を承ります。',
  keywords: [
    'WaiWai AI', 'ワイワイエーアイ', 'AI開発会社', 'システム開発会社', 
    'ITコンサルティング会社', 'DX推進', '東京都', 'AI企業'
  ],
  openGraph: {
    title: '会社概要・企業情報 | WaiWai AI',
    description:
      'WaiWai AI 株式会社は東京・渋谷のシステム開発会社です。新サービスの開発や社内業務の自動化について、代表の久保田が直接ご相談を承ります。',
    type: 'website',
  },
  alternates: {
    canonical: 'https://waiwaiai.com/company',
  },
};

// AboutPage Schema
const aboutPageSchema = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  name: '会社概要・企業情報',
  description: 'WaiWai AI 株式会社の会社情報、ミッション、事業内容について',
  url: 'https://waiwaiai.com/company',
  mainEntity: {
    '@type': 'Organization',
    name: 'WaiWai AI 株式会社',
    alternateName: 'WaiWai AI',
    description: 'WaiWai AI 株式会社は東京・渋谷のシステム開発会社です。新サービスの開発や社内業務の自動化について、代表の久保田が直接ご相談を承ります。',
    url: 'https://waiwaiai.com',
    logo: 'https://waiwaiai.com/logo-horizontal.png',
    foundingDate: '2025-01-23',
    address: {
      '@type': 'PostalAddress',
      postalCode: '150-0043',
      addressRegion: '東京都',
      addressLocality: '渋谷区',
      streetAddress: '道玄坂１丁目１０−８ 渋谷道玄坂東急ビル 2F-C',
      addressCountry: 'JP',
    },
    knowsAbout: [
      'AIシステム開発',
      'AI導入コンサルティング',
      'DX推進',
      'RPA自動化',
      'LLM',
      'RAG',
    ],
  },
};

export default function CompanyPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(aboutPageSchema),
        }}
      />
      <Hero initialView="company" />
    </>
  );
}
