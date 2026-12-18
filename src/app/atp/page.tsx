import type { Metadata } from 'next';
import ATPPageContent from '@/page-content/atp/index';

export const metadata: Metadata = {
    title: '自動化の進め方',
    description:
        '見積書の作成を例に、自動化する作業の選び方、試作で確かめること、社内で使い始めるまでの手順を説明します。',
    keywords: [
        'AI顧問', 'AI導入支援', 'AI業務改善', 'DX推進', 'AI自動化',
        'AI部門', 'AIトランスフォーメーション', '業務効率化',
        '中小企業 AI', 'AI導入 費用', 'AIコンサルティング',
        'KPI自動計測', 'AI実装', '月額AI顧問',
    ],
    openGraph: {
        title: '自動化の進め方 | WaiWai AI',
        description:
            'どこまで自動化するか、どこで人が確認するか。見積書の作成を例に説明します。',
        type: 'website',
        url: 'https://waiwaiai.com/atp',
    },
    alternates: {
        canonical: 'https://waiwaiai.com/atp',
    },
};

const atpSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: '自動化の進め方',
    description: '今の手順と試作品を比べ、確認や手直しを含めて作業時間がどれだけ短くなるかを確かめます。',
    provider: {
        '@type': 'Organization',
        name: 'WaiWai AI 株式会社',
    },
    areaServed: {
        '@type': 'Country',
        name: '日本',
    },
    hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: '業務自動化の手順',
        itemListElement: [
            {
                '@type': 'Offer',
                name: '業務の確認',
                description: '担当者に手順を聞き、自動化できる作業を選ぶ。',
            },
            {
                '@type': 'Offer',
                name: '試作',
                description: '過去の依頼を試作品で処理し、時間と正確さを比べる。',
            },
            {
                '@type': 'Offer',
                name: '導入後の運用',
                description: '金額の承認やデータの更新を誰が担当するか決める。',
            },
        ],
    },
};

export default function ATPPage() {
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(atpSchema),
                }}
            />
            <ATPPageContent />
        </>
    );
}
