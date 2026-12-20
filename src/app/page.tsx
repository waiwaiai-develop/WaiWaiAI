import type { Metadata } from 'next';
import Studio from '@/components/studio/Studio';

const title = 'WaiWai AI 株式会社 | 新サービスの開発と社内業務の自動化';
const description =
  '商談の録音から提案書をつくる。注文書を読み取って出荷を手配する。自社の研修を月額アプリにする。WaiWai AIは、企画・試作からサービスの公開、社内への導入まで一緒に進めます。';
const images = ['https://www.waiwaiai.com/voyage/office-honu.webp'];
const canonical = 'https://www.waiwaiai.com/';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  openGraph: {
    title,
    description,
    images,
    type: 'website',
    url: canonical,
    locale: 'ja_JP',
    siteName: 'WaiWai AI 株式会社',
  },
  twitter: { card: 'summary_large_image', title, description, images },
  alternates: { canonical },
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: title,
            description,
            url: canonical,
            mainEntity: { '@type': 'Organization', name: 'WaiWai AI 株式会社' },
          }),
        }}
      />
      <Studio />
    </>
  );
}
