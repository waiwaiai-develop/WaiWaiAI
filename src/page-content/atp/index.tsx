'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    ArrowRight,
    BarChart3,
    Bot,
    CheckCircle2,
    ClipboardList,
    MessageCircle,
    Route,
    Settings,
    Sparkles,
    Waves,
} from 'lucide-react';

const methodSteps = [
    {
        title: '手順をたどる',
        body: '最近の注文を一件選び、誰が単価を調べ、誰の承認を待っているのかを伺います。',
        icon: MessageCircle,
    },
    {
        title: '自動化する作業を選ぶ',
        body: '見積件数と作業時間から、品番の転記と単価の検索のどちらを先に自動化するか決めます。',
        icon: Route,
    },
    {
        title: '過去の注文で試す',
        body: '試作品で見積書を作り、実際に送った金額と照らし合わせます。値引きや特注品がある注文でも試します。',
        icon: Bot,
    },
    {
        title: '担当者を決める',
        body: '誰が価格表を更新するか、どの値引きに上長の承認が必要かを決めて、社内で使い始めます。',
        icon: Settings,
    },
];

const issueMap = [
    {
        issue: '朝の会議に集計が間に合わない',
        examples: ['各店の売上を集計', '前日と比較', '未提出の店に通知'],
    },
    {
        issue: '返品のたびに本部に電話が入る',
        examples: ['返品条件を検索', '根拠を表示', '例外は本部に確認'],
    },
    {
        issue: '月末の請求書チェックに追われる',
        examples: ['請求額を読み取る', '発注額と照合', '差額を通知'],
    },
];

const principles = [
    '確認にかかった時間も含めて、導入前と比べる',
    '判断の根拠になった資料を担当者が確認できる',
    '権限外の文書や他社の情報が表示されない',
    '例外を人に引き継ぎ、誤りを修正できる',
];

export default function ATPPage() {
    return (
        <div className="relative overflow-hidden bg-[#f8fbfd] pt-28 text-[#0f2238]">
            <div className="absolute inset-0 bg-[linear-gradient(110deg,rgba(238,247,251,0.94),rgba(247,241,232,0.74),rgba(255,255,255,0.98))]" aria-hidden="true" />
            <div className="absolute right-[-12%] top-24 h-[520px] w-[54%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(123,211,232,0.22),transparent_68%)]" aria-hidden="true" />

            <section className="relative mx-auto grid max-w-6xl gap-8 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_390px] lg:items-end">
                <div>
                    <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/70 px-4 py-2 text-sm font-bold text-[#075d56] backdrop-blur-xl">
                        <Waves className="h-4 w-4" />
                        Automation
                    </p>
                    <h1 className="font-serif text-4xl font-medium leading-tight sm:text-6xl">
                        確認も含めて
                        <br />
                        何分減らせる？
                    </h1>
                    <p className="mt-6 max-w-2xl text-base font-medium leading-8 text-[#425466]">
                        見積書を一瞬で作れても、金額の確認に時間がかかるかもしれません。そこで、依頼が届いてからお客様に返事をするまでの時間を、今の手順と試作品で比べます。
                    </p>
                </div>

                <div className="rounded-3xl border border-white/70 bg-white/76 p-5 shadow-[0_24px_70px_rgba(15,34,56,0.08)] backdrop-blur-xl">
                    <div className="flex items-center gap-3">
                        <ClipboardList className="h-8 w-8 shrink-0 text-teal-800" />
                        <div>
                            <p className="text-base font-bold text-[#0f2238]">たとえば、見積作成の場合</p>
                            <p className="mt-1 text-sm font-medium leading-6 text-[#425466]">
                                依頼書から品番と数量を読み取り、商品台帳の単価を入力します。特注品は価格を空欄にして、担当者に確認を頼みます。
                                <Link href="/?plan=sales#demo" className="mt-3 block font-bold text-teal-800 underline">見積作成のデモを試す</Link>
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="relative mx-auto max-w-6xl px-5 pb-16 sm:px-8">
                <div className="mb-6 flex items-end justify-between gap-4">
                    <div>
                        <p className="text-sm font-bold text-[#075d56]">Process</p>
                        <h2 className="mt-2 text-3xl font-bold text-[#0f2238]">自動化の手順</h2>
                    </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {methodSteps.map((step, index) => {
                        const Icon = step.icon;
                        return (
                            <motion.article
                                key={step.title}
                                initial={{ opacity: 0, y: 16 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: '-80px' }}
                                transition={{ duration: 0.4, delay: index * 0.04, ease: 'easeOut' }}
                                className="rounded-3xl border border-white/70 bg-white/76 p-5 shadow-[0_20px_60px_rgba(15,34,56,0.08)] backdrop-blur-xl"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-bold text-[#7a8a99]">{String(index + 1).padStart(2, '0')}</span>
                                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eef7fb] text-[#075d56]">
                                        <Icon className="h-6 w-6" />
                                    </span>
                                </div>
                                <h3 className="mt-5 text-xl font-bold text-[#0f2238]">{step.title}</h3>
                                <p className="mt-3 text-sm font-medium leading-7 text-[#425466]">{step.body}</p>
                            </motion.article>
                        );
                    })}
                </div>
            </section>

            <section className="relative mx-auto grid max-w-6xl gap-6 px-5 pb-16 sm:px-8 lg:grid-cols-[0.9fr_1.1fr]">
                <div className="rounded-3xl border border-white/70 bg-white/76 p-6 shadow-[0_20px_60px_rgba(15,34,56,0.08)] backdrop-blur-xl">
                    <p className="mb-3 flex items-center gap-2 text-sm font-bold text-[#075d56]">
                        <Sparkles className="h-4 w-4" />
                        試作で確かめること
                    </p>
                    <h2 className="text-3xl font-bold leading-tight text-[#0f2238]">本番に進む判断基準</h2>
                    <div className="mt-6 grid gap-3">
                        {principles.map((item) => (
                            <div key={item} className="flex items-center gap-3 rounded-2xl bg-[#f8fbfd] px-4 py-4 text-sm font-bold text-[#0f2238]">
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#075d56]" />
                                {item}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="rounded-3xl border border-white/70 bg-white/76 p-6 shadow-[0_20px_60px_rgba(15,34,56,0.08)] backdrop-blur-xl">
                    <p className="mb-3 flex items-center gap-2 text-sm font-bold text-[#075d56]">
                        <ClipboardList className="h-4 w-4" />
                        ほかの業務での自動化の例
                    </p>
                    <div className="grid gap-4">
                        {issueMap.map((item) => (
                            <div key={item.issue} className="rounded-2xl bg-[#f8fbfd] p-4">
                                <h3 className="text-base font-bold text-[#0f2238]">{item.issue}</h3>
                                <div className="mt-3 flex flex-wrap gap-2">
                                    {item.examples.map((example) => (
                                        <span key={example} className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#425466]">
                                            {example}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="relative mx-auto max-w-6xl px-5 pb-20 sm:px-8">
                <div className="grid gap-4 rounded-3xl bg-[#063939] p-6 text-white shadow-[0_24px_70px_rgba(11,79,113,0.22)] md:grid-cols-[1fr_auto] md:items-center md:p-8">
                    <div>
                        <p className="flex items-center gap-2 text-sm font-bold text-[#7bd3e8]">
                            <BarChart3 className="h-4 w-4" />
                            Next Step
                        </p>
                        <h2 className="mt-2 text-2xl font-bold">月の件数と、1件にかかる時間をお聞かせください。</h2>
                    </div>
                    <a href="/contact" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-bold text-[#063939] transition hover:-translate-y-0.5">
                        無料で相談する
                        <ArrowRight className="h-4 w-4" />
                    </a>
                </div>
            </section>
        </div>
    );
}
