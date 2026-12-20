import type { Metadata } from 'next';
import Studio from '@/components/studio/Studio';

const title = 'WaiWai AI 株式会社｜AIシステム開発・コンサルティング';
const description =
  '受注処理や見積書の作成を自動化するシステムと、自社ブランドで販売するAIアプリを企画から一緒につくります。開発を担当する代表の久保田に、初回60分無料でご相談いただけます。';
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
