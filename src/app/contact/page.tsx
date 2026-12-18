import type { Metadata } from 'next';
import ContactSection from '@/components/ContactSection';

export const metadata: Metadata = {
    title: 'お問い合わせ | WaiWai AI',
    description:
        '法人向けAIシステム開発や業務改善、試作のサポート、個別指導についてWaiWai AIに相談できます。',
    alternates: {
        canonical: '/contact',
    },
};

export default function ContactPage() {
    return (
        <ContactSection />
    );
}
