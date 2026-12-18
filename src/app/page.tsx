import type { Metadata } from 'next';
import Studio from '@/components/studio/Studio';

const title = 'WaiWai AI 株式会社 | 新サービスの開発と社内業務の自動化';
const description =
  '自社の仕組みを月額サービスとして販売する。保守契約の更新漏れを防ぐ。全店舗の在庫を配分する。新規事業の立ち上げと業務システムの開発を、代表の久保田が企画から担当します。';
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
