'use client';

import {
  Orbit,
  Layers,
  Box,
  DraftingCompass,
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  ArrowRight,
  Plus,
  X,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { casesData } from '@/data/casesData';
import { proposals } from '@/data/proposals';
import BrandMessage from '../BrandMessage';
import SupportDetail from './SupportDetail';
import { mountSea } from './sea';
import Sound from './Sound';
import FireShow from '../fire/FireShow';
import Inquiry from './Inquiry';
import { Estimate, Workflow, type RequestDraft } from './Workflow';
import s from './voyage.module.css';

const chapters = [
  { id: 'top', label: 'Home', name: 'トップ' },
  { id: 'demo', label: 'Demo', name: '業務デモ' },
  { id: 'services', label: 'Services', name: 'サービス・料金' },
  { id: 'works', label: 'Product', name: '自社プロダクト' },
  { id: 'company', label: 'Company', name: '会社情報' },
  { id: 'fire', label: 'Sunset', name: 'ファイヤーダンス' },
];

const values = [
  ['時間', '会議が終われば、議事録もできている。', 'その場で、次の一歩を決められる。'],
  ['心', '明日の予定と準備を、AIと確認する。', '気がかりを残さずに、今日を終えられる。'],
  ['つながり', '面談の記録は、AIに任せる。', '目の前の人の表情を見ながら、話を聴ける。'],
  ['創造性', '思いついたアイデアを、その場で試作する。', '見せ合ううちに、また次の案が浮かぶ。'],
  ['挑戦', '初めての商談を、AIと何度でも練習する。', '自分の言葉で、提案できるようになる。'],
  ['未来', 'ベテランの判断の理由を、AIと記録する。', '次の世代が、その経験から学べる。'],
];

function Values() {
  const [active, setActive] = useState(0);
  return (
    <div className={s.values}>
      <div role="tablist" aria-label="六つの豊かさ" className={s.choices}>
        {values.map(([name], index) => (
          <button
            key={name}
            id={'value-' + index}
            role="tab"
            aria-selected={active === index}
            aria-controls="value-story"
            tabIndex={active === index ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={(event) => {
              const next = {
                ArrowLeft: index - 1,
                ArrowRight: index + 1,
                Home: 0,
                End: values.length - 1,
              };
              if (!Object.hasOwn(next, event.key)) return;
              event.preventDefault();
              const i = (next[event.key as keyof typeof next] + values.length) % values.length;
              setActive(i);
              document.getElementById('value-' + i)?.focus({ preventScroll: true });
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="value-story" aria-labelledby={'value-' + active} aria-live="polite">
        <p className={s.intro} key={active}>
          {values[active][1]}
          <br />
          {values[active][2]}
        </p>
      </div>
    </div>
  );
}

type Panel =
  | { kind: 'menu' | 'company' }
  | { kind: 'contact'; draft?: RequestDraft }
  | { kind: 'service' | 'work' | 'estimate'; index: number };

function Wave() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 46 25"
      width="46"
      height="25"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
    >
      <path
        strokeLinecap="round"
        d="M1 15Q8 10 16 15T31 15T45 15M1 21Q8 16 16 21T31 21T45 21M13 13a10 10 0 0 1 20 0"
      />
    </svg>
  );
}

function Label({ children }: { children: string }) {
  return (
    <p className={s.label}>
      <Wave />
      {children}
    </p>
  );
}

export default function Voyage() {
  const root = useRef<HTMLDivElement>(null);
  const modal = useRef<HTMLDialogElement>(null);
  const drum = useRef<((hit: number) => void) | null>(null);
  const [chapter, setChapter] = useState(0);
  const [panel, setPanel] = useState<Panel | null>(null);
  const last = chapter === chapters.length - 1;

  useEffect(() => {
    const element = root.current!;
    const dispose = mountSea(element, setChapter);
    // Let WebKit resolve the initial fragment before enabling animated navigation.
    const enableMotion = () => {
      element.dataset.interactive = '';
    };
    if (document.readyState === 'complete') enableMotion();
    else window.addEventListener('load', enableMotion, { once: true });
    const readHash = () => {
      if (location.hash === '#contact') setPanel({ kind: 'contact' });
      if (location.hash === '#about') document.getElementById('company')?.scrollIntoView();
    };
    readHash();
    window.addEventListener('hashchange', readHash);
    return () => {
      dispose();
      window.removeEventListener('load', enableMotion);
      delete element.dataset.interactive;
      window.removeEventListener('hashchange', readHash);
    };
  }, []);

  useEffect(() => {
    const dialog = modal.current!;
    if (!panel) return;
    dialog.showModal();
    dialog.scrollTop = 0;
    dialog.querySelector('button')?.focus({ preventScroll: true });
  }, [panel]);

  function close() {
    modal.current?.close();
    setPanel(null);
    if (location.hash === '#contact')
      history.replaceState(null, '', location.pathname + location.search);
  }

  function request(draft: RequestDraft) {
    setPanel({ kind: 'contact', draft });
  }

  function contact() {
    setPanel({ kind: 'contact' });
  }

  const service = panel?.kind === 'service' ? proposals[panel.index] : null;
  const work = panel?.kind === 'work' ? casesData[panel.index] : null;
  const selectedDraft = work
    ? { topic: work.category, message: work.request, plan: work.plan }
    : null;

  return (
    <div className={s.root} ref={root} data-chapter={chapters[chapter].id}>
      <div className={s.stage} aria-hidden="true">
        <div className={s.layer} data-scene="lagoon">
          <Image
            unoptimized
            loading="eager"
            fetchPriority="high"
            fill
            src="/voyage/shallows.webp"
            alt=""
            className={s.plate}
          />
          <div className={s.rays} />
        </div>
        <div className={s.layer} data-scene="island">
          <Image unoptimized fill src="/voyage/breeze.webp" alt="" className={s.plate} />
          <Image
            unoptimized
            width={820}
            height={547}
            src="/voyage/palms.webp"
            alt=""
            className={s.palms}
          />
        </div>
        <div className={s.layer} data-scene="deep">
          <canvas data-hologram="" />
          <Image
            unoptimized
            src="/voyage/honu.webp"
            width={1320}
            height={880}
            alt=""
            className={s.fallback}
          />
        </div>
        <div className={s.layer} data-scene="encounter">
          <Image
            unoptimized
            fill
            src="/voyage/encounter.webp"
            alt=""
            fetchPriority="low"
            className={s.plate}
          />
        </div>
        <div className={s.layer} data-scene="beach">
          <Image
            unoptimized
            fill
            src="/voyage/waikiki-day.webp"
            alt=""
            fetchPriority="low"
            className={s.plate}
          />
        </div>
        <div className={s.layer} data-scene="fire" />
        <div className={s.diver} data-diver="">
          <div className={s.honu}>
            <Image
              unoptimized
              loading="eager"
              fetchPriority="high"
              src="/voyage/honu.webp"
              width={1320}
              height={880}
              alt=""
            />
            <i />
            <i />
            <i />
            <i />
          </div>
        </div>
        <Image
          unoptimized
          className={s.reef}
          data-reef=""
          src="/voyage/reef.webp"
          width={860}
          height={573}
          alt=""
        />
        <canvas className={s.water} data-water="" />
        <div className={s.vignette} />
      </div>

      <header className={s.header}>
        <Link href="/" aria-label="WaiWai AI トップ" className={s.logo}>
          <Image
            unoptimized
            loading="eager"
            src="/brand/logo-horizontal-dark.png"
            width={760}
            height={154}
            alt="WaiWai AI"
          />
        </Link>
        <nav aria-label="メインメニュー" className={s.nav}>
          {chapters.slice(1, -1).map(({ id, name }, i) => (
            <a key={id} href={'#' + id} aria-current={chapter === i + 1 ? 'location' : undefined}>
              {name}
            </a>
          ))}
        </nav>
        <button className={s.contact} onClick={contact} aria-haspopup="dialog">
          無料相談 <ArrowUpRight size={17} strokeWidth={1.6} />
        </button>
        <button
          className={s.menu}
          aria-label="メニューを開く"
          aria-expanded={panel?.kind === 'menu'}
          onClick={() => setPanel({ kind: 'menu' })}
        >
          <i />
          <i />
        </button>
      </header>

      <nav className={s.track} aria-label="ページ内の移動">
        {chapters.map(({ id, name }, i) => (
          <a
            key={id}
            href={'#' + id}
            aria-label={name}
            aria-current={chapter === i ? 'location' : undefined}
          >
            <span>{name}</span>
            <i />
          </a>
        ))}
      </nav>

      <div className={s.controls}>
        <a className={s.scroll} href={'#' + chapters[last ? 0 : chapter + 1].id}>
          <span>{last ? <ArrowUp /> : <ArrowDown />}</span>
          {last ? 'Back to top' : chapter === 4 ? 'Fire dance' : 'Scroll to explore'}
        </a>
        <Sound chapter={chapter} drum={drum} />
      </div>

      <section className={s.chapter} id="top" aria-labelledby="voyage-title">
        <div className={s.copy}>
          <h1 id="voyage-title">
            <BrandMessage />
          </h1>
          <p className={s.promise}>
            アイデアの段階から、アプリを一緒につくります。
            <br />
            見積書の作成や売上集計も自動化します。
          </p>
          <div className={s.heroActions}>
            <a href="#services" className={s.consult}>
              サービスを見る <ArrowDown size={18} />
            </a>
            <a className={s.textAction} href="#demo">
              業務デモを試す <ArrowDown size={17} />
            </a>
          </div>
        </div>
      </section>

      <section className={s.chapter} id="demo" aria-labelledby="demo-heading">
        <div className={s.copy}>
          <Label>Demo</Label>
          <h2 id="demo-heading">業務デモ</h2>
          <Workflow
            compact
            contact={request}
            estimate={(index) => setPanel({ kind: 'estimate', index })}
          />
        </div>
      </section>

      <section className={s.chapter} id="services" aria-labelledby="services-heading">
        <div className={s.copy}>
          <Label>Services &amp; Fees</Label>
          <h2 id="services-heading">開発の流れと費用</h2>
          <p className={s.feeInfo}>試作と本開発は別々にお見積もりします。</p>
          <div className={s.items}>
            {proposals.map(({ title, lead }, index) => (
              <button
                key={title}
                onClick={() => setPanel({ kind: 'service', index })}
                aria-haspopup="dialog"
              >
                <small>0{index + 1}</small>
                <span>
                  <small>{lead}</small>
                  {title}
                </span>
                <Plus />
              </button>
            ))}
          </div>
          <Link href="/services" className={s.compare}>
            AI導入の相談・個別指導などの料金を見る <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className={s.model} data-honu-view="" role="group" aria-label="3Dホヌの展示">
          <button
            type="button"
            className={s.orbit}
            data-orbit=""
            aria-label="ホヌを回す。左右にドラッグするか矢印キーで回転、ホームキーで元の向きに戻す"
            title="左右にドラッグして回転"
          >
            <Orbit size={15} /> <span>ドラッグで回転</span>
          </button>
          <div className={s.phases} role="group" aria-label="ホヌの表示を選択">
            <button type="button" data-phase="2" aria-pressed="true">
              <DraftingCompass />
              設計図
            </button>
            <button type="button" data-phase="1" aria-pressed="false">
              <Layers />
              分解
            </button>
            <button type="button" data-phase="0" aria-pressed="false">
              <Box />
              完成
            </button>
          </div>
        </div>
      </section>

      <section className={s.chapter} id="works" aria-labelledby="works-heading">
        <div className={s.copy}>
          <Label>Product</Label>
          <h2 id="works-heading">
            髪を染める前に、
            <br />
            仕上がりを見比べる。
          </h2>
          <div className={s.items}>
            {casesData.map(({ id, client, project }, index) => (
              <button
                key={id}
                onClick={() => setPanel({ kind: 'work', index })}
                aria-haspopup="dialog"
              >
                <span>
                  <small>{client}</small>
                  {project}
                </span>
                <ArrowUpRight />
              </button>
            ))}
          </div>
          <p className={s.caption}>背景の人物はイメージです。</p>
        </div>
      </section>

      <section className={s.chapter} id="company" aria-labelledby="company-heading">
        <div className={s.copy}>
          <Label>Company</Label>
          <h2 id="company-heading">
            開発者に直接
            <br />
            ご相談ください
          </h2>
          <p className={s.intro}>
            作りたいアプリや、手間のかかる仕事を
            <br />
            お聞かせください。仕様書は不要です。
          </p>
          <div className={s.heroActions}>
            <a href="/booking" className={s.consult}>
              無料相談を予約 <ArrowUpRight size={18} />
            </a>
            <button className={s.textAction} onClick={contact} aria-haspopup="dialog">
              メールで相談 <ArrowRight size={17} />
            </button>
          </div>
          <p className={s.bookingNote}>Google Meet・60分枠　／　担当　代表 久保田 慧</p>
          <button
            className={s.profile}
            onClick={() => setPanel({ kind: 'company' })}
            aria-haspopup="dialog"
          >
            WaiWai AI 株式会社{' '}
            <span>
              会社概要 <Plus size={16} />
            </span>
          </button>
        </div>
        <footer className={s.footer}>
          <Link href="/blog" prefetch={false}>
            ブログ
          </Link>
          <Link href="/privacy" prefetch={false}>
            プライバシーポリシー
          </Link>
          <Link href="/terms" prefetch={false}>
            利用規約
          </Link>
          <Link href="/commercial-act" prefetch={false}>
            特商法表記
          </Link>
          <small>© WaiWai AI Inc.</small>
        </footer>
      </section>

      <section className={s.chapter} id="fire" aria-label="浜辺のファイヤーダンス">
        <FireShow voyage active={last} beat={drum} />
      </section>

      <dialog
        className={s.dialog}
        ref={modal}
        aria-labelledby="panel-title"
        onCancel={close}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className={s.sheet}>
          <button className={s.close} aria-label="閉じる" onClick={close}>
            <X strokeWidth={1.4} />
          </button>
          {panel?.kind === 'company' && (
            <>
              <Label>Company</Label>
              <h2 id="panel-title">会社概要</h2>
              <p className={s.bio}>
                代表の久保田が、初回相談から設計、開発、導入後の改善まで直接担当します。自社では美容サロン向けに、カウンセリングと髪色のシミュレーションができる接客システムを開発しています。
              </p>
              <dl className={s.company}>
                <dt>会社名</dt>
                <dd>WaiWai AI 株式会社</dd>
                <dt>代表取締役</dt>
                <dd>久保田 慧</dd>
                <dt>設立</dt>
                <dd>2025年1月23日</dd>
                <dt>所在地</dt>
                <dd>
                  東京都渋谷区道玄坂1丁目10-8
                  <br />
                  渋谷道玄坂東急ビル 2F-C
                </dd>
                <dt>事業内容</dt>
                <dd>AIシステム開発・コンサルティング・試作のサポート・AI個別指導</dd>
              </dl>
              <h3>WaiWaiは、ハワイ語で「豊かさ」。</h3>
              <p>たとえば、前回の接客メモを探す時間を、お客様と話す時間に。</p>
              <Values />
              <button className={s.action} onClick={contact}>
                お問い合わせ <ArrowRight />
              </button>
            </>
          )}
          {panel?.kind === 'menu' && (
            <nav className={s.directory}>
              <h2 className="sr-only" id="panel-title">
                メニュー
              </h2>
              {chapters.map(({ id, label, name }) => (
                <a key={id} href={'#' + id} onClick={close}>
                  {name} <small>{label}</small>
                </a>
              ))}
              <Link href="/">
                公式トップに戻る <small>Home</small>
              </Link>
              <Link href="/services">
                料金・個別指導 <small>Plans</small>
              </Link>
              <button onClick={contact}>
                無料相談 <small>Contact</small>
              </button>
            </nav>
          )}
          {service && <SupportDetail key={service.id} proposal={service} request={request} />}
          {work && (
            <>
              <Label>Product</Label>
              <h2 id="panel-title">{work.project}</h2>
              <p>{work.client}</p>
              <h3>取り組んだ課題</h3>
              <p>{work.problem}</p>
              <h3>担当したこと</h3>
              <p>{work.solution}</p>
              <h3>導入後の流れ</h3>
              <p>{work.flow}</p>
              <p className={s.tags}>{work.tags.join('  /  ')}</p>
            </>
          )}
          {selectedDraft && (
            <button className={s.action} onClick={() => request(selectedDraft)}>
              この内容で相談する <ArrowRight />
            </button>
          )}
          {panel?.kind === 'estimate' && <Estimate index={panel.index} contact={request} />}
          <Inquiry
            active={panel?.kind === 'contact'}
            draft={panel?.kind === 'contact' ? panel.draft : undefined}
          />
        </div>
      </dialog>
    </div>
  );
}
