import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Noto_Sans_JP } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { paths } from '@/data/support';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import FloatingConsultCTA from '@/components/FloatingConsultCTA';
import AIChatWidget from '@/components/AIChatWidget';
import PageAssemblyStage from '@/components/PageAssemblyStage';

const GA_MEASUREMENT_ID = 'G-PCFC14QV8B';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
  preload: true,
});

const notoSansJP = Noto_Sans_JP({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-noto-sans-jp',
  display: 'swap',
  preload: true,
});

const siteTitle = 'WaiWai AI 株式会社 | 新サービスの開発と社内業務の自動化';
const siteDescription =
  '商談の録音から提案書をつくる。注文書を読み取って出荷を手配する。自社の研修を月額アプリにする。WaiWai AIは、企画・試作からサービスの公開、社内への導入まで一緒に進めます。';

export const metadata: Metadata = {
  metadataBase: new URL('https://waiwaiai.com'),
  icons: {
    icon: '/logo-symbol.png',
    apple: '/logo-symbol.png',
  },
  title: {
    default: siteTitle,
    template: '%s | WaiWai AI',
  },
  description: siteDescription,
  keywords: [
    'AI開発', 'ITコンサルティング', 'DX推進', 'RAG', 'LLM', 'RPA',
    '業務自動化', 'AIエージェント', 'チャットボット開発', '社内AI', 'Azure OpenAI',
    'システム開発', 'Next.js', 'React', 'フルスクラッチ開発', '業務効率化',
    'コスト削減', 'AI導入支援', 'DXコンサル', 'IT投資', 'デジタルトランスフォーメーション',
    '中小企業 AI導入', '中小企業 DX', 'AI活用 コンサルティング', 'AI業務効率化',
    'DX推進 中小企業', 'AI顧問', 'AIトランスフォーメーション', '中小企業向けAI'
  ],
  authors: [{ name: 'WaiWai AI 株式会社' }],
  creator: 'WaiWai AI 株式会社',
  publisher: 'WaiWai AI 株式会社',
  formatDetection: {
    telephone: true,
    date: true,
    address: true,
  },
  openGraph: {
    type: 'website',
    locale: 'ja_JP',
    url: 'https://waiwaiai.com',
    siteName: 'WaiWai AI 株式会社',
    title: siteTitle,
    description: siteDescription,
    images: [
      {
        url: 'https://waiwaiai.com/og-image.png',
        width: 1200,
        height: 630,
        alt: 'WaiWai AI 株式会社 - 新サービスの開発と社内業務の自動化',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@waiwai_ai',
    creator: '@waiwai_ai',
    title: siteTitle,
    description: siteDescription,
    images: ['/og-image.png'],
  },
  alternates: {
    canonical: 'https://waiwaiai.com',
    languages: {
      'ja-JP': 'https://waiwaiai.com',
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  verification: {
    // Google Search Console用（設定時に追加）
    // google: 'verification-code',
  },
  category: 'technology',
  classification: 'AI開発, ITコンサルティング, システム開発',
};

// Organization Schema
const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'WaiWai AI 株式会社',
  alternateName: ['WaiWai AI', 'ワイワイエーアイ'],
  url: 'https://waiwaiai.com',
  logo: {
    '@type': 'ImageObject',
    url: 'https://waiwaiai.com/logo-horizontal.png',
    width: 400,
    height: 100,
  },
  description: siteDescription,
  address: {
    '@type': 'PostalAddress',
    postalCode: '150-0043',
    addressRegion: '東京都',
    addressLocality: '渋谷区',
    streetAddress: '道玄坂１丁目１０−８ 渋谷道玄坂東急ビル 2F-C',
    addressCountry: 'JP',
  },
  sameAs: [],
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'sales',
    availableLanguage: ['Japanese'],
  },
  knowsAbout: [
    'AIシステム開発',
    'AI導入コンサルティング',
    'DX推進',
    'RPA自動化',
    'LLM',
    'RAG',
    'Azure OpenAI',
    'Next.js',
    'React',
    '業務効率化',
  ],
  areaServed: {
    '@type': 'Country',
    name: '日本',
  },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'AIソリューション',
    itemListElement: [
      ...paths.map(({ name, approach }) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name, description: approach },
      })),
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: 'フルスクラッチ自動化システム開発',
          description: '業務フローのボトルネックを解決するリーンなWebシステム開発',
        },
      },
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: '既存業務プロセス（DX）の自動化・RPA',
          description: 'SaaS間データ連携・定型業務の自動化',
        },
      },
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: 'AI/ITコンサルティング',
          description: '導入費と削減できる作業時間を比べて、投資の優先順位をご提案します',
        },
      },
    ],
  },
};

// WebSite Schema
const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'WaiWai AI 株式会社',
  url: 'https://waiwaiai.com',
  description: siteDescription,
  inLanguage: 'ja-JP',
  publisher: {
    '@type': 'Organization',
    name: 'WaiWai AI 株式会社',
  },
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: 'https://waiwaiai.com/search?q={search_term_string}',
    },
    'query-input': 'required name=search_term_string',
  },
};

// LocalBusiness Schema
const localBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': ['Organization', 'LocalBusiness'],
  name: 'WaiWai AI 株式会社',
  image: 'https://waiwaiai.com/logo-horizontal.png',
  '@id': 'https://waiwaiai.com',
  url: 'https://waiwaiai.com',
  telephone: '',
  address: {
    '@type': 'PostalAddress',
    postalCode: '150-0043',
    addressRegion: '東京都',
    addressLocality: '渋谷区',
    streetAddress: '道玄坂１丁目１０−８ 渋谷道玄坂東急ビル 2F-C',
    addressCountry: 'JP',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 35.6762,
    longitude: 139.6503,
  },
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '09:00',
    closes: '18:00',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja" className={`${plusJakarta.variable} ${notoSansJP.variable}`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>
      </head>
      <body className="antialiased font-sans text-slate-900 overflow-x-hidden bg-white">
        <div className="min-h-screen flex flex-col">
          <PageAssemblyStage header={<Navbar />} footer={<Footer />}>
            {children}
          </PageAssemblyStage>
        </div>
        <FloatingConsultCTA />
        {process.env.ANTHROPIC_API_KEY && <AIChatWidget />}

        {/* JSON-LD Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessSchema),
          }}
        />
      </body>
    </html>
  );
}
