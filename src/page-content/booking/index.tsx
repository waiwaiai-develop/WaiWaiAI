'use client';

import { checkDraft } from '@/lib/checkDraft';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { findShowcase } from '@/data/showcase';
import { findBusinessCase } from '@/data/businessCases';
import { findIdea } from '@/data/ideas';
import { firstMeeting, findOption } from '@/data/support';
import { leadEvent } from '@/lib/leadEvents';
import { findProject } from '@/data/proposals';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Calendar,
    Clock,
    User,
    Mail,
    Building2,
    MessageSquare,
    CheckCircle2,
    ArrowLeft,
    Loader2,
    Video,
    AlertCircle,
    Zap,
    Shield,
    TrendingUp,
} from 'lucide-react';

const ease = [0.16, 1, 0.3, 1] as [number, number, number, number];

interface Slot {
    start: string;
    end: string;
    date: string;
    time: string;
}

interface BookingResult {
    success: boolean;
    meetLink: string;
    date: string;
    time: string;
    token: string;
}

const services = [
    {
        icon: Zap,
        title: '法人向けAI開発',
        desc: '業務の見直しから試作・本番運用まで',
    },
    {
        icon: Shield,
        title: '試作のサポート',
        desc: '自社サービスに加えたい機能を一緒に試作',
    },
    {
        icon: TrendingUp,
        title: 'AI家庭教師・AIレスキュー',
        desc: 'Claude Codeの個別指導や技術相談',
    },
];

export default function BookingPageContent() {
    const [step, setStep] = useState<'slots' | 'form' | 'done'>('slots');
    const [plan, setPlan] = useState<string>();
    const project = findProject(plan) ?? findShowcase(plan) ?? findBusinessCase(plan) ?? findIdea(plan);
    const inquiry = plan ? '/contact?plan=' + plan + '#contact-form' : '/contact#contact-form';
    const [slots, setSlots] = useState<Slot[]>([]);
    const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
    const [loadingSlots, setLoadingSlots] = useState(true);
    const [slotError, setSlotError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');
    const [result, setResult] = useState<BookingResult | null>(null);

    const [form, setForm] = useState({
        name: '',
        email: '',
        company: '',
        topic: '',
    });

    // Generate next 7 days (today + 6) for the calendar columns
    const weekDates = useMemo(() => {
        const days = ['日', '月', '火', '水', '木', '金', '土'];
        const tokyo = new Date(Date.now() + 9 * 60 * 60 * 1000);
        const today = new Date(tokyo.getUTCFullYear(), tokyo.getUTCMonth(), tokyo.getUTCDate());
        return Array.from({ length: 7 }, (_, i) => {
            const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
            return {
                key: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`,
                label: `${d.getMonth() + 1}/${d.getDate()}(${days[d.getDay()]})`,
                fullLabel: `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日(${days[d.getDay()]})`,
            };
        });
    }, []);

    // Hour rows for the calendar grid (9-18, since 18-19 is the last 1h slot)
    const HOURS = useMemo(() => Array.from({ length: 10 }, (_, i) => 9 + i), []);

    // Lookup map: "{fullDateLabel}|{hour}" -> Slot
    const slotMap = useMemo(() => {
        const map = new Map<string, Slot>();
        for (const slot of slots) {
            const startHour = parseInt(slot.time.split(':')[0], 10);
            map.set(`${slot.date}|${startHour}`, slot);
        }
        return map;
    }, [slots]);

    useEffect(() => {
        const option = findOption(new URLSearchParams(window.location.search).get('plan'));
        setPlan(option?.id);
        if (option) setForm((current) => current.topic ? current : { ...current, topic: (option.id === 'ai-check' && checkDraft()) || option.message });
        const fetchSlots = async () => {
            setLoadingSlots(true);
            setSlotError('');
            try {
                const res = await fetch('/api/booking', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action: 'getSlots' }),
                });
                if (!res.ok) throw new Error('空き枠の取得に失敗しました');
                const data = await res.json();
                if (data?.success === false || !Array.isArray(data?.slots)) throw new Error('Invalid slot response');
                setSlots(data.slots);
            } catch {
                setSlotError('空き枠の取得に失敗しました。しばらくしてから再度お試しください。');
            } finally {
                setLoadingSlots(false);
            }
        };
        fetchSlots();
    }, []);

    const availableDays = useMemo(() => {
        const byDate = new Map<string, Slot[]>();
        for (const slot of slots) {
            const day = byDate.get(slot.date);
            if (day) day.push(slot);
            else byDate.set(slot.date, [slot]);
        }
        return Array.from(byDate);
    }, [slots]);

    useEffect(() => {
        if (step !== 'slots') document.getElementById('booking-progress')?.scrollIntoView({ block: 'start' });
    }, [step]);

    const handleSlotSelect = (slot: Slot) => {
        leadEvent('booking_slot_selected', 'booking', plan);
        setSelectedSlot(slot);
        setStep('form');
    };

    const handleBack = () => {
        setStep('slots');
        setSubmitError('');
    };

    const handleFormChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedSlot || submitting) return;

        if (!form.name.trim() || !form.email.trim() || !form.company.trim()) {
            setSubmitError('必須項目をすべて入力してください。');
            return;
        }
        if (!/^\S+@\S+\.\S+$/.test(form.email)) {
            setSubmitError('有効なメールアドレスを入力してください。');
            return;
        }

        setSubmitting(true);
        setSubmitError('');

        try {
            const res = await fetch('/api/booking', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'book',
                    name: form.name.trim(),
                    email: form.email,
                    company: form.company.trim(),
                    topic: form.topic,
                    slotStart: selectedSlot.start,
                    slotEnd: selectedSlot.end,
                }),
            });

            if (!res.ok) throw new Error('予約に失敗しました');

            const data = await res.json();
            if (data.success !== true) throw new Error(data.error ?? '予約に失敗しました');

            leadEvent('generate_lead', 'booking', plan);
            setResult(data);
            setStep('done');
        } catch (err) {
            leadEvent('consultation_error', 'booking', plan);
            setSubmitError(
                err instanceof Error ? err.message : '予約に失敗しました。時間をおいて再度お試しください。'
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="relative min-h-[calc(100svh-80px)] overflow-hidden bg-[#f7f8ef] pb-12 pt-24 sm:pb-20 lg:pt-32">
            <div className="container mx-auto px-5 sm:px-6 md:px-12 max-w-5xl relative z-10">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease }}
                    className="mb-6 text-center sm:mb-8"
                >
                    <span className="mb-3 inline-block text-xs font-semibold uppercase tracking-widest text-teal-800 sm:mb-5">
                        Free Consultation
                    </span>
                    <h1 className="mb-4 font-serif text-2xl font-semibold tracking-wide text-[#063939] sm:mb-5 sm:text-4xl md:text-5xl">
                        無料相談を予約する
                    </h1>
                    <p className="mx-auto max-w-2xl text-pretty text-sm leading-7 text-slate-700 sm:text-base sm:leading-8">
                        {project ? <>
                            <strong className="block text-teal-800">{project.title}のご相談</strong>
                            当日は、{project.ask}を分かる範囲でお聞かせください。代表の久保田が試作の進め方と費用の決まり方をご説明します。
                        </> : firstMeeting}
                    </p>
                </motion.div>

                {/* Step indicator (3 steps: 日程選択 / 情報入力 / 日程調整完了) */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1, ease }}
                    id="booking-progress"
                    className="mb-6 flex scroll-mt-24 items-center justify-center gap-2 sm:mb-7 sm:gap-3"
                >
                    {(
                        [
                            { key: 'slots', label: '日程選択' },
                            { key: 'form', label: '情報入力' },
                            { key: 'done', label: '日程調整完了' },
                        ] as const
                    ).map((s, i, arr) => {
                        const order = ['slots', 'form', 'done'] as const;
                        const currentIdx = order.indexOf(step);
                        const myIdx = order.indexOf(s.key);
                        const isActive = step === s.key;
                        const isPast = myIdx < currentIdx;
                        return (
                            <div key={s.key} className="flex items-center gap-2 sm:gap-3">
                                <div className="flex flex-col items-center gap-1.5">
                                    <span
                                        className={`hidden text-xs font-medium sm:block ${
                                            isActive || isPast ? 'text-slate-800' : 'text-slate-400'
                                        }`}
                                    >
                                        {s.label}
                                    </span>
                                    <div
                                        className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-semibold transition-all duration-300 ${
                                            isActive
                                                ? 'bg-[#075d56] text-white shadow-md shadow-teal-200'
                                                : isPast
                                                ? 'bg-emerald-500 text-white'
                                                : 'bg-slate-100 text-slate-400'
                                        }`}
                                    >
                                        {isPast ? (
                                            <CheckCircle2 className="w-4 h-4" />
                                        ) : (
                                            i + 1
                                        )}
                                    </div>
                                </div>
                                {i < arr.length - 1 && (
                                    <div
                                        className={`h-px w-16 sm:w-20 ${
                                            isPast ? 'bg-emerald-300' : 'bg-slate-200'
                                        }`}
                                    />
                                )}
                            </div>
                        );
                    })}
                </motion.div>

                <AnimatePresence mode="wait">
                    {/* Step 1: Slot selection (TimeRex-style calendar grid) */}
                    {step === 'slots' && (
                        <motion.div
                            key="slots"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.4, ease }}
                        >
                            <div className="glass-panel p-5 shadow-[0_8px_40px_rgba(0,0,0,0.07)] sm:p-6 md:p-8">
                                {/* Section heading */}
                                <div className="mb-4">
                                    <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 mb-1">
                                        1. 日程選択
                                    </h2>
                                    <p className="text-sm text-slate-500">
                                        オンライン相談（Google Meet・<span className="font-bold text-slate-700">60分</span>）
                                    </p>
                                </div>

                                {loadingSlots && (
                                    <div className="flex flex-col items-center justify-center py-16 gap-3">
                                        <Loader2 className="w-8 h-8 text-teal-500 animate-spin" />
                                        <p className="text-sm text-slate-500">空き枠を取得しています...</p>
                                    </div>
                                )}

                                {slotError && (
                                    <div className="rounded-xl border border-red-100 bg-red-50 p-4">
                                        <div className="flex items-start gap-3">
                                            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
                                            <div>
                                                <p className="text-sm font-bold text-red-700">{slotError}</p>
                                                <p className="mt-2 text-xs leading-6 text-red-700/80">
                                                    急ぎの場合は通常問い合わせから希望日時を書いて送ってください。
                                                </p>
                                            </div>
                                        </div>
                                        <div className="mt-4 grid gap-2 sm:grid-cols-2">
                                            <button
                                                type="button"
                                                onClick={() => window.location.reload()}
                                                className="min-h-11 rounded-lg border border-red-200 bg-white px-4 text-sm font-bold text-red-700 transition hover:bg-red-100"
                                            >
                                                再読み込みする
                                            </button>
                                            <a
                                                href={inquiry}
                                                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-teal-700 px-4 text-sm font-bold text-white transition hover:bg-teal-800"
                                            >
                                                フォームで送る
                                            </a>
                                        </div>
                                    </div>
                                )}

                                {!loadingSlots && !slotError && slots.length === 0 && (
                                    <div className="py-10 text-center sm:py-16">
                                        <Calendar className="mx-auto mb-4 h-12 w-12 text-slate-200" />
                                        <p className="text-slate-500 font-medium mb-2">現在空き枠がありません</p>
                                        <p className="text-sm text-slate-400">
                                            お問い合わせフォームよりご連絡ください。
                                        </p>
                                        <a
                                            href={inquiry}
                                            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-teal-700 px-5 text-sm font-bold text-white transition hover:bg-teal-800"
                                        >
                                            希望日時を送る
                                        </a>
                                    </div>
                                )}

                                {!loadingSlots && !slotError && slots.length > 0 && (
                                    <div>
                                        {/* Timezone label */}
                                        <div className="flex items-center justify-start mb-2">
                                            <span className="text-xs text-slate-500">
                                                日本時間（UTC+9）
                                            </span>
                                        </div>

                                        <div className="space-y-3 lg:hidden">
                                            {availableDays.map(([date, options], index) => (
                                                <details key={date} open={index === 0} className="rounded-xl border border-slate-200 bg-white">
                                                    <summary className="cursor-pointer px-3 py-4 text-sm font-bold text-slate-800">
                                                        {date}
                                                        <span className="ml-2 text-xs text-teal-700">空き {options.length}枠</span>
                                                    </summary>
                                                    <div className="grid grid-cols-2 gap-2 px-2 pb-3 sm:grid-cols-3">
                                                        {options.map((slot) => (
                                                            <button
                                                                key={slot.start}
                                                                type="button"
                                                                aria-label={date + ' ' + slot.time}
                                                                onClick={() => handleSlotSelect(slot)}
                                                                className="min-h-12 rounded-lg bg-teal-700 text-xs font-bold whitespace-nowrap text-white active:bg-teal-900"
                                                            >
                                                                {slot.time}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </details>
                                            ))}
                                        </div>

                                        {/* Calendar grid */}
                                        <div className="hidden overflow-x-auto -mx-2 px-2 lg:block">
                                            <div
                                                className="min-w-[720px] rounded-xl border border-slate-200 bg-white/60 overflow-hidden"
                                                style={{ ['--grid' as never]: '56px repeat(7, minmax(0, 1fr)) 56px' }}
                                            >
                                                {/* Header row: empty | dates | empty */}
                                                <div
                                                    className="grid bg-slate-50/80 border-b border-slate-200"
                                                    style={{ gridTemplateColumns: 'var(--grid)' }}
                                                >
                                                    <div></div>
                                                    {weekDates.map((d) => (
                                                        <div
                                                            key={d.key}
                                                            className="text-center py-3 text-sm font-semibold text-slate-700"
                                                        >
                                                            {d.label}
                                                        </div>
                                                    ))}
                                                    <div></div>
                                                </div>

                                                {/* Hour rows */}
                                                {HOURS.map((hour) => (
                                                    <div
                                                        key={hour}
                                                        className="grid border-b border-slate-100 last:border-b-0"
                                                        style={{ gridTemplateColumns: 'var(--grid)' }}
                                                    >
                                                        {/* Left hour label */}
                                                        <div className="flex items-start justify-end pr-2 pt-2 text-xs text-slate-500 font-medium">
                                                            {String(hour).padStart(2, '0')}:00
                                                        </div>
                                                        {/* Slot cells */}
                                                        {weekDates.map((d) => {
                                                            const slot = slotMap.get(`${d.fullLabel}|${hour}`);
                                                            return (
                                                                <div
                                                                    key={d.key}
                                                                    className="p-1 border-l border-slate-100 first:border-l-0 min-h-[56px]"
                                                                >
                                                                    {slot ? (
                                                                        <button
                                                                            aria-label={d.fullLabel + ' ' + slot.time}
                                                                            onClick={() => handleSlotSelect(slot)}
                                                                            className="w-full h-full min-h-[48px] rounded-lg bg-[#075d56] text-white text-xs sm:text-sm font-semibold hover:bg-teal-700 active:scale-[0.97] transition-all duration-150 shadow-sm shadow-teal-200/60 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-1"
                                                                        >
                                                                            {slot.time}
                                                                        </button>
                                                                    ) : null}
                                                                </div>
                                                            );
                                                        })}
                                                        {/* Right hour label */}
                                                        <div className="flex items-start justify-start pl-2 pt-2 text-xs text-slate-500 font-medium">
                                                            {String(hour).padStart(2, '0')}:00
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <p className="text-xs text-slate-400 mt-3 text-center md:text-left">
                                            今日から7日間の空き枠です。ご希望の時間を選ぶと、お申し込み内容の入力に進みます。
                                        </p>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}

                    {/* Step 2: Form */}
                    {step === 'form' && selectedSlot && (
                        <motion.div
                            key="form"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.4, ease }}
                        >
                            <div className="glass-panel p-5 shadow-[0_8px_40px_rgba(0,0,0,0.07)] sm:p-8 md:p-10">
                                {/* Selected slot summary */}
                                <div className="flex items-center gap-3 p-4 rounded-2xl bg-teal-50/80 border border-teal-100 mb-8">
                                    <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center shrink-0">
                                        <Calendar className="w-5 h-5 text-teal-800" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-slate-900 text-sm">
                                            {selectedSlot.date}
                                        </p>
                                        <p className="text-teal-800 text-sm flex items-center gap-1">
                                            <Clock className="w-3.5 h-3.5" />
                                            {selectedSlot.time}
                                        </p>
                                    </div>
                                    <button
                                        onClick={handleBack} disabled={submitting}
                                        className="ml-auto flex items-center gap-1 text-sm text-slate-500 hover:text-teal-800 transition-colors"
                                    >
                                        <ArrowLeft className="w-4 h-4" />
                                        変更する
                                    </button>
                                </div>

                                <form onSubmit={handleSubmit}>
                                    <div className="grid gap-5 sm:grid-cols-2">
                                        {/* Name */}
                                        <div className="flex flex-col gap-1.5">
                                            <label
                                                htmlFor="name"
                                                className="text-sm font-medium text-slate-700 flex items-center gap-1.5"
                                            >
                                                <User className="w-3.5 h-3.5 text-slate-400" />
                                                お名前
                                                <span className="text-red-500 text-xs">*</span>
                                            </label>
                                            <input
                                                id="name"
                                                name="name" autoComplete="name"
                                                type="text"
                                                value={form.name}
                                                onChange={handleFormChange}
                                                placeholder="山田 太郎"
                                                required
                                                className="glass-input w-full px-4 py-3 text-base md:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                                            />
                                        </div>

                                        {/* Email */}
                                        <div className="flex flex-col gap-1.5">
                                            <label
                                                htmlFor="email"
                                                className="text-sm font-medium text-slate-700 flex items-center gap-1.5"
                                            >
                                                <Mail className="w-3.5 h-3.5 text-slate-400" />
                                                メールアドレス
                                                <span className="text-red-500 text-xs">*</span>
                                            </label>
                                            <input
                                                id="email"
                                                name="email" autoComplete="email"
                                                type="email"
                                                value={form.email}
                                                onChange={handleFormChange}
                                                placeholder="taro@example.com"
                                                required
                                                className="glass-input w-full px-4 py-3 text-base md:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                                            />
                                        </div>

                                        {/* Company */}
                                        <div className="flex flex-col gap-1.5 sm:col-span-2">
                                            <label
                                                htmlFor="company"
                                                className="text-sm font-medium text-slate-700 flex items-center gap-1.5"
                                            >
                                                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                                                会社名・屋号（個人の方は「個人」）
                                                <span className="text-red-500 text-xs">*</span>
                                            </label>
                                            <input
                                                id="company"
                                                name="company" autoComplete="organization"
                                                type="text"
                                                value={form.company}
                                                onChange={handleFormChange}
                                                placeholder="株式会社〇〇"
                                                required
                                                className="glass-input w-full px-4 py-3 text-base md:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                                            />
                                        </div>

                                        {/* Topic */}
                                        <div className="flex flex-col gap-1.5 sm:col-span-2">
                                            <label
                                                htmlFor="topic"
                                                className="text-sm font-medium text-slate-700 flex items-center gap-1.5"
                                            >
                                                <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                                                相談したいこと（任意）
                                            </label>
                                            <textarea
                                                id="topic"
                                                name="topic"
                                                rows={plan === 'ai-check' ? 8 : 3}
                                                value={form.topic}
                                                onChange={handleFormChange}
                                                placeholder="例　見積もりの依頼が毎日50件ほど届き、当日中に返信できずにいます。"
                                                className="glass-input w-full px-4 py-3 text-base md:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none resize-none"
                                            />
                                            <p className="text-xs leading-6 text-slate-600">社外秘の資料や顧客情報は記載せず、<a href="/privacy" target="_blank" rel="noopener" className="underline">プライバシーポリシー</a>をご確認の上、ご予約ください。</p>
                                        </div>
                                    </div>

                                    {/* Error */}
                                    <AnimatePresence>
                                        {submitError && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }}
                                                className="mt-5 flex items-start gap-3 p-4 bg-red-50 rounded-xl border border-red-100"
                                            >
                                                <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                                                <p className="text-sm text-red-700">{submitError}</p>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    {/* Submit */}
                                    <div className="mt-8 flex flex-col sm:flex-row gap-3">
                                        <button
                                            type="button"
                                            onClick={handleBack} disabled={submitting}
                                            className="flex items-center justify-center gap-2 px-6 py-3 rounded-2xl border border-slate-200 text-slate-600 font-medium text-sm hover:bg-slate-50 transition-colors"
                                        >
                                            <ArrowLeft className="w-4 h-4" />
                                            戻る
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={submitting}
                                            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-[#075d56] text-white font-semibold text-sm hover:bg-teal-700 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 shadow-lg shadow-teal-200"
                                        >
                                            {submitting ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                    予約処理中...
                                                </>
                                            ) : (
                                                <>
                                                    <Video className="w-4 h-4" />
                                                    予約を確定する
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </motion.div>
                    )}

                    {/* Step 3: Done */}
                    {step === 'done' && result && (
                        <motion.div
                            key="done"
                            initial={{ opacity: 0, scale: 0.97 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.5, ease }}
                        >
                            {/* Confirmation */}
                            <div className="glass-panel p-8 md:p-12 shadow-[0_8px_40px_rgba(0,0,0,0.07)] text-center mb-8">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ duration: 0.4, delay: 0.1, type: 'spring', stiffness: 200 }}
                                    className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6"
                                >
                                    <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                                </motion.div>
                                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-3">
                                    予約が完了しました！
                                </h2>
                                <p className="text-slate-600 mb-8">
                                    ご登録のメールアドレスに確認メールをお送りしました。
                                </p>

                                {/* Details */}
                                <div className="inline-flex flex-col gap-3 text-left p-6 rounded-2xl bg-teal-50/80 border border-teal-100 mb-8 w-full max-w-sm mx-auto">
                                    <div className="flex items-center gap-3">
                                        <Calendar className="w-4 h-4 text-teal-800 shrink-0" />
                                        <span className="text-sm font-semibold text-slate-900">{result.date}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Clock className="w-4 h-4 text-teal-800 shrink-0" />
                                        <span className="text-sm text-slate-700">{result.time}</span>
                                    </div>
                                    <div className="w-full h-px bg-teal-100" />
                                    <div className="flex items-start gap-3">
                                        <Video className="w-4 h-4 text-teal-800 shrink-0 mt-0.5" />
                                        <a
                                            href={result.meetLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-sm text-teal-800 hover:text-teal-800 underline underline-offset-2 break-all font-medium"
                                        >
                                            Google Meet に参加する
                                        </a>
                                    </div>
                                </div>

                                <p className="text-xs text-slate-400">
                                    予約 ID: {result.token}
                                </p>
                            </div>

                            {/* Service introduction */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.3, ease }}
                            >
                                <p className="text-center text-sm font-semibold text-slate-500 uppercase tracking-widest mb-5">
                                    WaiWai AI のサービス
                                </p>
                                <div className="grid gap-4 sm:grid-cols-3">
                                    {services.map((svc, idx) => (
                                        <motion.div
                                            key={svc.title}
                                            initial={{ opacity: 0, y: 14 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.4, delay: 0.4 + idx * 0.08, ease }}
                                            className="glass-card p-6"
                                        >
                                            <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center mb-4">
                                                <svc.icon className="w-5 h-5 text-teal-800" />
                                            </div>
                                            <h3 className="font-semibold text-slate-900 text-sm mb-1.5">
                                                {svc.title}
                                            </h3>
                                            <p className="text-xs text-slate-500 leading-relaxed">
                                                {svc.desc}
                                            </p>
                                        </motion.div>
                                    ))}
                                </div>

                                <div className="text-center mt-8">
                                    <Link
                                        href="/"
                                        className="inline-flex items-center gap-2 text-sm text-teal-800 hover:text-teal-800 font-medium transition-colors"
                                    >
                                        <ArrowLeft className="w-4 h-4" />
                                        トップページへ戻る
                                    </Link>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </section>
    );
}
