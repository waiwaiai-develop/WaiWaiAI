import type { Metadata } from 'next';
import BookingPageContent from '@/page-content/booking/index';

export const metadata: Metadata = {
    title: '無料相談を予約する | WaiWai AI',
    description:
        'WaiWai AI 株式会社との無料相談をオンラインで簡単予約。法人向けAI開発、業務改善、試作のサポートや個別指導の進め方と費用をGoogle Meetでご案内します。',
    openGraph: {
        title: '無料相談を予約する | WaiWai AI',
        description:
            '必要な支援と費用について無料でご相談いただけます。空き枠からお好きな日時を選んでください。',
        type: 'website',
        url: 'https://waiwaiai.com/booking',
    },
    alternates: {
        canonical: 'https://waiwaiai.com/booking',
    },
};

export default function BookingPage() {
    return <BookingPageContent />;
}
