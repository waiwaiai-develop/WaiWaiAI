import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { leadEvent, type Entry } from '@/lib/leadEvents';
import c from '../contact.module.css';
import { findShowcase } from '@/data/showcase';
import { findBusinessCase } from '@/data/businessCases';
import { findIdea } from '@/data/ideas';
import { projectOffers } from '../studio/offers';
import ProjectScope, { withScope } from '@/components/ProjectScope';
import { businessName, projects } from '@/data/proposals';
import { firstMeeting, paths, starters } from '@/data/support';
import type { RequestDraft } from './Workflow';
import s from './voyage.module.css';

export default function Inquiry({
  active,
  draft,
  standalone = false,
  reserve,
  entry = standalone ? 'contact' : 'voyage',
}: {
  active: boolean;
  draft?: RequestDraft;
  standalone?: boolean;
  reserve?: (plan?: string) => React.ReactNode;
  entry?: Entry;
}) {
  const router = useRouter();
  const [category, setCategory] = useState<string>(businessName);
  const started = useRef(false);
  const [plan, setPlan] = useState<string>();
  const idea = findShowcase(plan) ?? findBusinessCase(plan) ?? findIdea(plan);
  const selectedProject = projects.find((p) => p.id === plan);
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState<RequestDraft>();
  const edited = useRef(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');

  useEffect(() => {
    if (!active && status === 'sent') setStatus('idle');
  }, [active, status]);

  useLayoutEffect(() => {
    if (!active) return;
    if (!draft) {
      setPending(undefined);
      if (!edited.current && standalone) {
        setMessage('');
        setPlan(undefined);
        setCategory(businessName);
      }
      return;
    }
    if (edited.current) {
      setPending(draft);
    } else {
      setMessage(draft.message);
      setCategory(draft.topic);
      setPlan(draft.plan);
      setPending(undefined);
    }
  }, [draft, active, standalone]);

  function begin(topic?: string) {
    if (started.current) return;
    leadEvent('consultation_start', entry, topic);
    started.current = true;
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (status === 'sending') return;
    if (!message.trim()) {
      const field = form.querySelector('textarea')!;
      field.setCustomValidity('お問い合わせ内容をご入力ください。');
      field.reportValidity();
      field.setCustomValidity('');
      return;
    }
    const values = new FormData(form);
    const fields = {
      company: String(values.get('company') || '').trim() || '未記入',
      name: values.get('name'),
      phone: values.get('phone') ?? '',
      email: values.get('email'),
      category,
      message: withScope(message, values),
    };
    setStatus('sending');
    try {
      const result = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
      });
      if (!result.ok || (await result.json()).success !== true) throw Error();
      leadEvent('generate_lead', entry, plan);
      started.current = false;
      form.reset();
      setMessage('');
      setPending(undefined);
      edited.current = false;
      setCategory(businessName);
      setPlan(undefined);
      setStatus('sent');
      if (standalone && entry === 'contact') router.push('/contact/thanks');
      form.closest('dialog')?.scrollTo(0, 0);
    } catch {
      leadEvent('consultation_error', entry, plan);
      setStatus('failed');
    }
  }

  return (
    <div hidden={!active}>
      {!standalone && <h2 id={active ? 'panel-title' : undefined}>無料相談・お問い合わせ</h2>}
      {status === 'sent' ? (
        <p role="status">
          ご相談を受け付けました。代表の久保田が内容を確認し、ご入力のメールアドレスにご連絡します。
        </p>
      ) : (
        <form className={s.form} onSubmit={submit} onChange={() => begin(plan)}>
          {!standalone && (
            <>
              <p className={s.contactIntro}>
                {category === businessName
                  ? '代表の久保田が、進め方や費用についてメールでお答えします。仕様書や企画書は不要です。'
                  : firstMeeting}
              </p>
              <a href={plan ? `/booking?plan=${plan}` : '/booking'} className={s.book}>
                オンライン相談を予約（初回無料・60分）
                <ArrowUpRight size={16} />
              </a>
            </>
          )}
          {reserve?.(plan)}
          <div className={c.message}>
            <label htmlFor="contact-message">
              {reserve ? 'メールで相談する' : '相談したいこと'}
            </label>
            {standalone && !draft && (
              <span className={c.examples} role="group" aria-label="相談文の例を選ぶ">
                {starters.map((selected) => (
                  <button
                    type="button"
                    aria-pressed={plan === selected.id}
                    key={selected.id}
                    onClick={() => {
                      begin(selected.id);
                      const clear = !edited.current && plan === selected.id;
                      const sample = selected.message;
                      if (edited.current) {
                        setPending({ plan: selected.id, topic: businessName, message: sample });
                        return;
                      }
                      setMessage(clear ? '' : sample);
                      setCategory(businessName);
                      setPlan(clear ? undefined : selected.id);
                    }}
                  >
                    {selected.label}
                  </button>
                ))}
              </span>
            )}
            <textarea
              id="contact-message"
              name="message"
              value={message}
              placeholder="例　毎日、注文書の入力に3時間かかります。自動化できますか？"
              rows={plan === 'ai-check' ? 8 : findBusinessCase(plan) ? 5 : draft ? 4 : 3}
              required
              onChange={(e) => {
                setMessage(e.target.value);
                edited.current = Boolean(e.target.value.trim());
                if (!edited.current) {
                  setPending(undefined);
                  if (!draft) setPlan(undefined);
                }
              }}
            />
            {standalone && idea && <small>{idea.ask}が分かれば、お書きください。</small>}
            {standalone && selectedProject && (
              <small>{projectOffers[selectedProject.id].personal}</small>
            )}
            {pending && (
              <button
                type="button"
                className={c.append}
                onClick={() => {
                  setMessage((message.trim() + '\n' + pending.message).trim());
                  setCategory(pending.topic);
                  setPlan(pending.plan);
                  setPending(undefined);
                }}
              >
                ＋ 今回の相談内容を下書きに追記する
              </button>
            )}
          </div>

          <label className={standalone ? c.pair : undefined}>
            お名前
            <input
              name="name"
              required
              pattern=".*\S.*"
              autoComplete="name"
              placeholder="山田 太郎"
            />
          </label>
          <label className={standalone ? c.pair : undefined}>
            メールアドレス
            <input
              type="email"
              name="email"
              required
              autoComplete="email"
              placeholder="name@example.jp"
            />
          </label>
          <label>
            会社名・屋号（任意）
            <input name="company" autoComplete="organization" />
          </label>
          <details className={c.more}>
            <summary>検討状況やご希望の時期を伝える（任意）</summary>
            <label>
              ご相談の種類
              <select
                id="contact-category"
                name="category"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPlan(undefined);
                }}
                required
              >
                <option value="" disabled>
                  選択してください
                </option>
                <option value="相談して決めたい">相談して決めたい</option>
                {[
                  businessName,
                  ...paths.map(({ name }) => name),
                  '無料のコスト削減診断を希望',
                  'AIコンサルティング',
                  'AIシステム開発',
                  '業務自動化・定着支援',
                  'AIエージェント構築',
                  'フルスクラッチ開発',
                  '協業・提携',
                  'その他',
                ].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>

            {category === businessName && <ProjectScope dark={!standalone} />}
            {standalone && (
              <label>
                電話番号（任意）
                <input name="phone" type="tel" autoComplete="tel" />
              </label>
            )}
          </details>
          <small>機密情報や顧客情報は記載しないでください。</small>
          <small>
            <a href="/privacy" target="_blank" rel="noopener">
              プライバシーポリシー
            </a>
            に同意の上、送信してください。
          </small>
          {status === 'failed' && (
            <p role="alert">
              受付を確認できませんでした。入力内容はこの画面に残っています。再度お試しいただくか、
              <a
                href={plan ? '/booking?plan=' + plan : '/booking'}
                target="_blank"
                rel="noopener"
                className="underline"
              >
                オンライン相談を予約
              </a>
              してください。
            </p>
          )}
          <button type="submit" className={s.action} disabled={status === 'sending'}>
            {status === 'sending' ? '送信中…' : '相談内容を送信する'} <ArrowRight />
          </button>
        </form>
      )}
    </div>
  );
}
