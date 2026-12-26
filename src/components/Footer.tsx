import Link from 'next/link';
import Image from 'next/image';

const footerGroups = [
    {
        title: 'サービス',
        links: [
            { href: '/services#projects', label: '法人向けAI開発・導入支援' },
            { href: '/services#build', label: '試作のサポート' },
            { href: '/services#learn', label: 'AI家庭教師' },
            { href: '/services#rescue', label: 'AIレスキュー' },
        ],
    },
    {
        title: 'ナレッジ',
        links: [
            { href: '/atp', label: '自動化の進め方' },
            { href: '/blog', label: 'ブログ' },
        ],
    },
    {
        title: '会社情報',
        links: [
            { href: '/contact', label: 'お問い合わせ' },
            { href: '/company', label: '会社概要' },
            { href: '/privacy', label: 'プライバシーポリシー' },
            { href: '/commercial-act', label: '特商法表記' },
        ],
    },
];

export default function Footer() {
    return (
        <footer className="relative overflow-hidden bg-[#042e33] text-white">
            <div
                className="absolute inset-0 opacity-45"
                aria-hidden="true"
                style={{
                    background:
                        'linear-gradient(135deg, rgba(18,122,119,0.22) 0%, transparent 42%), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(0deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
                    backgroundSize: 'auto, 44px 44px, 44px 44px',
                }}
            />
            <div className="relative z-10 mx-auto max-w-[912px] px-5 py-10 sm:px-6 lg:px-0">
                <div>
                    <Link prefetch={false} href="/" className="inline-flex">
                        <Image
                            src="/brand/logo-horizontal-dark.png"
                            width={760}
                            height={154}
                            sizes="(max-width: 640px) 237px, 276px"
                            alt="WaiWai AI"
                            className="h-12 w-auto object-contain sm:h-14"
                        />
                    </Link>
                    <h2 className="mt-4 max-w-xl text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
                        新サービスの開発と業務の自動化
                    </h2>
                    <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300">
                        代表の久保田が、初回の打ち合わせから設計・開発まで担当します。
                    </p>
                </div>

                <div className="mt-10 grid gap-8 border-t border-white/10 pt-8 md:grid-cols-3">
                    {footerGroups.map((group) => (
                        <div key={group.title}>
                            <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-slate-400">{group.title}</h4>
                            <ul className="space-y-2.5" role="list">
                                {group.links.map((link) => (
                                    <li key={`${group.title}-${link.label}`}>
                                        <Link prefetch={false} href={link.href} className="text-sm leading-5 text-slate-200 transition-colors hover:text-white">
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div className="mt-9 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-slate-300 sm:flex-row sm:items-center sm:justify-between">
                    <p>© WaiWai AI, Inc. All Rights Reserved.</p>
                    <div className="flex flex-wrap gap-x-6 gap-y-2">
                        <Link prefetch={false} href="/privacy" className="hover:text-slate-200">Privacy</Link>
                        <Link prefetch={false} href="/terms" className="hover:text-slate-200">Terms</Link>
                        <Link prefetch={false} href="/commercial-act" className="hover:text-slate-200">Legal</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
