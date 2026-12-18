'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDown,
  CalendarDays,
  Check,
  FileDown,
  Menu,
  Plus,
  X,
  Waves,
  BookOpen,
  Headset,
  CodeXml,
  ChevronRight,
  Layers,
  Workflow as FlowIcon,
  MessagesSquare,
  Flame,
  Play,
} from 'lucide-react';
import { businessName, proposals, findProject, type Project } from '@/data/proposals';
import { casesData } from '@/data/casesData';
import { leadEvent, type Entry } from '@/lib/leadEvents';
import BrandMessage from '../BrandMessage';
import { Estimate, Workflow, type RequestDraft } from '../voyage/Workflow';
import Inquiry from '../voyage/Inquiry';
import BusinessLab from '../business/BusinessLab';
import { caseFor, findBusinessCase, type BusinessCase } from '@/data/businessCases';
import { findIdea } from '@/data/ideas';
import IdeaGallery from './IdeaGallery';
import Honu from './Honu';
import FireShow from '../fire/FireShow';
import Dive from './Dive';
import { offers, overview, projectOffers } from './offers';
import s from './studio.module.css';

const navigation = [
  ['demo', '開発例'],
  ['works', '費用対効果'],
  ['services', 'サービス'],
  ['process', '進め方・費用'],
  ['faq', 'よくある質問'],
  ['company', '会社概要'],
];
const services = ['product', 'efficiency'] as const;
const specialties = [
  {
    icon: Layers,
    title: '新サービスの開発',
    need: ['社内の仕組みを', '他社にも販売したい'],
    copy: 'まずはお客様に試してもらうアプリを作ります。使った方の声をもとに機能や料金を一緒に決め、会員登録や決済の仕組みを整えて公開します。',
    link: '/cases#platform',
    action: '月額サービスの開発例を見る',
  },
  {
    icon: FlowIcon,
    title: '業務の自動化',
    need: ['全店の在庫を見ながら、', '仕入れと値下げを減らしたい'],
    copy: '販売・在庫・入荷予定を一つの画面にまとめ、商品をどの店に何点移すかを提案します。承認後は、各店への指示と入荷確認まで管理できます。',
    link: '/cases#allocation',
    action: '在庫配分の開発例を見る',
  },
  {
    icon: MessagesSquare,
    title: 'AI導入の相談',
    need: ['AIに予算をかけるなら、', 'どの業務から始めるべき？'],
    copy: '売上の見込みと、導入後にかかる人件費や運用費を試算します。まず何を試し、どの数字を見て本開発を決めるかをご提案します。',
    link: '/services#consulting',
    action: '相談できる内容と費用を見る',
  },
];
const defaultJob = proposals.findIndex((p) => p.id === 'sales');
const questions = [
  [
    '初回の相談には何を用意すればいいですか？',
    '資料の準備は不要です。新サービスなら「誰に使ってほしいか」、業務の自動化なら「何に時間がかかっているか」をお聞かせください。',
  ],
  [
    '新サービスが売れそうか、先に確かめられますか？',
    'はい。たとえば月額制のアプリなら、まず一つの機能を試作します。お客様に使っていただき、どんな条件なら契約したいかを伺います。',
  ],
  [
    'どこから費用がかかりますか？',
    '初回のオンライン相談は60分まで無料です。詳しい調査や設計、試作は有料です。事前に費用をお伝えし、正式にご依頼をいただいてから着手します。',
  ],
  [
    '試作だけでも依頼できますか？',
    'はい。実際に操作できる試作品と、試した結果をまとめた資料をお渡しします。その後の開発を依頼するかどうかは、結果を見てからお決めください。',
  ],
  [
    '今使っているソフトはそのまま使えますか？',
    'お使いのソフト名を教えてください。直接データをやり取りできるか、難しい場合はファイルの書き出しや取り込みで対応できるかを調べます。',
  ],
  [
    '見積もりには何が含まれますか？',
    '設計、開発、テストなど、ご依頼の範囲ごとに費用と納期をお伝えします。たとえば見積書を作るだけの場合と、上司の承認後に販売管理ソフトへ登録する場合では、開発費が変わります。保守費とAIの利用料は別にご案内します。',
  ],
  [
    '相談の前に顧客データを送る必要はありますか？',
    '送る必要はありません。初回は架空の品番や金額でご説明ください。実際の資料を使う場合は、誰が閲覧できるか、どこに保管し、いつ削除するかを事前に決めます。',
  ],
  [
    'Claude Codeの使い方だけでも教えてもらえますか？',
    'はい。「AI家庭教師」で、初期設定から個別にお教えします。作りかけのアプリが動かない場合は「AIレスキュー」で一緒に原因を調べます。どちらも有料です。',
  ],
];
type View =
  | { kind: 'inquiry'; draft?: RequestDraft; entry: Entry }
  | { kind: 'estimate'; index: number }
  | { kind: 'menu' };
const project = (item: Project | BusinessCase) => ({
  topic: businessName,
  plan: item.id,
  message: item.message,
});

function Waterline() {
  return (
    <svg className={s.wave} aria-hidden="true" viewBox="0 0 1440 130" preserveAspectRatio="none">
      <defs>
        <linearGradient id="sea-line">
          <stop stopColor="#25b6bc" />
          <stop offset=".52" stopColor="#7bcbe8" />
          <stop offset="1" stopColor="#24b995" />
        </linearGradient>
      </defs>
      {Array.from({ length: 17 }, (_, i) => (
        <path
          key={i}
          fill="none"
          stroke="url(#sea-line)"
          opacity={0.29 - i * 0.009}
          strokeWidth=".82"
          d={
            'M-50 ' +
            (19 + i * 5) +
            ' C270 ' +
            (114 + i * 3) +
            ' 540 ' +
            (129 - i * 2) +
            ' 820 ' +
            (77 + i * 2) +
            ' S1260 ' +
            (-30 + i * 7) +
            ' 1510 ' +
            (42 + i * 5)
          }
        />
      ))}
    </svg>
  );
}
function Kicker({ children }: { children: string }) {
  return (
    <div className={s.kicker}>
      <Waves size={21} />
      {children}
    </div>
  );
}

export default function Studio() {
  const [view, setView] = useState<View | null>(null);
  const [selection, setSelection] = useState<Project>();
  const [priority, setPriority] = useState<BusinessCase>();
  const [legacy, setLegacy] = useState(false);
  const [samplesOpen, setSamplesOpen] = useState(false);
  const item = priority ?? caseFor(selection?.id);
  const demoIndex = proposals.findIndex((p) => p.id === selection?.id);
  const job = demoIndex < 0 ? defaultJob : demoIndex;
  const [scrolled, setScrolled] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const current = proposals[job];
  const offer = offers[current.id];
  const focus = selection ? projectOffers[selection.id] : overview;
  const inquiry = priority ? project(priority) : selection ? project(selection) : undefined;
  const booking = inquiry ? '/booking?plan=' + inquiry.plan : '/booking';
  const product = selection?.id === 'product';
  const choose = (id: Project['id'], entry: 'hero' | 'workflow') => {
    const url = new URL(window.location.href);
    const reset = entry === 'hero' && id === selection?.id;
    if (reset) url.searchParams.delete('plan');
    else url.searchParams.set('plan', id);
    url.searchParams.delete('idea');
    url.hash = entry === 'workflow' ? 'samples' : '';
    history.replaceState(null, '', url);
    setPriority(undefined);
    setSelection(reset ? undefined : findProject(id));
    if (!reset) leadEvent('project_selected', entry, id);
  };
  const request = (entry: Entry, draft?: RequestDraft) => {
    leadEvent('consultation_open', entry, draft?.plan);
    setView({ kind: 'inquiry', entry, draft });
  };
  function close() {
    dialog.current?.close();
    setView(null);
    if (location.hash === '#contact')
      history.replaceState(null, '', location.pathname + location.search);
  }
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 45);
    const deepLink = () => {
      const plan = new URLSearchParams(location.search).get('plan');
      const picked = findProject(plan);
      const specific = findBusinessCase(plan);
      setPriority(specific);
      setLegacy(!!findIdea(new URLSearchParams(location.search).get('idea')));
      setSelection(picked);
      if (location.hash === '#samples') setSamplesOpen(true);
      if (location.hash === '#works' && findIdea(new URLSearchParams(location.search).get('idea')))
        requestAnimationFrame(() =>
          document.getElementById('products')?.scrollIntoView({ behavior: 'instant' }),
        );
      if (location.hash === '#contact') {
        setView({
          kind: 'inquiry',
          entry: 'contact',
          draft: specific ? project(specific) : picked ? project(picked) : undefined,
        });
      }
      if (location.hash === '#about') document.getElementById('company')?.scrollIntoView();
    };
    onScroll();
    deepLink();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hashchange', deepLink);
    window.addEventListener('popstate', deepLink);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('hashchange', deepLink);
      window.removeEventListener('popstate', deepLink);
    };
  }, []);
  useEffect(() => {
    const node = dialog.current;
    if (!node || !view) return;
    if (!node.open) node.showModal();
    node.scrollTop = 0;
    node.querySelector('button')?.focus({ preventScroll: true });
  }, [view]);
  return (
    <div className={s.site}>
      <header data-studio-nav="" className={s.header} data-raised={scrolled}>
        <div className={s.headInner}>
          <a className={s.logo} href="#top">
            <Image
              priority
              src="/logo-horizontal.png"
              width={720}
              height={149}
              sizes="190px"
              alt="WaiWai AI"
            />
          </a>
          <nav aria-label="メインナビゲーション">
            {navigation.map(([id, name]) => (
              <a key={id} href={'#' + id}>
                {name}
              </a>
            ))}
          </nav>
          <button
            className={s.contactNav}
            aria-haspopup="dialog"
            onClick={() => request('header', inquiry)}
          >
            無料相談 <ArrowUpRight size={17} />
          </button>
          <button
            className={s.menu}
            aria-label="メニューを開く"
            aria-expanded={view?.kind === 'menu'}
            onClick={() => setView({ kind: 'menu' })}
          >
            <Menu size={26} />
          </button>
        </div>
      </header>
      <Dive plan={item.theme} consult={() => request('proposal', project(item))}>
        <section className={s.hero}>
          <Waterline />
          <div className={s.heroGrid}>
            <div className={s.lead} data-copy="">
              <p className={s.eyebrow}>
                <Waves size={26} strokeWidth={1.8} />
                AIシステム開発・コンサルティング
              </p>
              <h1>
                <BrandMessage />
              </h1>
              <div className={s.choices} role="group" aria-label="相談テーマを選ぶ">
                {services.map((id) => (
                  <button
                    type="button"
                    key={id}
                    aria-pressed={
                      id === selection?.id || (id === 'efficiency' && !!selection && !product)
                    }
                    onClick={() => choose(id, 'hero')}
                  >
                    {id === 'product' ? <Layers size={17} /> : <FlowIcon size={17} />}
                    {projectOffers[id].label}
                  </button>
                ))}
              </div>
              <p className={s.body} aria-live="polite" aria-atomic="true">
                {focus.summary.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </p>
            </div>
            <div className={s.art} data-shell="">
              <Image
                priority
                unoptimized
                src="/voyage/office-honu.webp"
                width={1402}
                height={1122}
                alt="ガラスのホヌの甲羅に広がる、ヤシの木と働く人たちのオフィス"
              />
              <i />
              <i />
              <i />
            </div>
            <div className={s.heroActions} data-copy="">
              <div className={s.buttons}>
                <button
                  className={s.primary}
                  aria-haspopup="dialog"
                  onClick={() => request('hero', inquiry)}
                >
                  無料で相談する <ArrowRight size={20} />
                </button>
                <a className={s.link} href="#demo">
                  開発例を見る <ArrowDown size={17} />
                </a>
              </div>
              <small>
                <Check size={16} /> 仕様書は不要です <Check size={16} />{' '}
                開発担当の代表が直接お話しします
              </small>
            </div>
          </div>
          <a className={s.scrollCue} data-copy="" href="#demo" aria-label="開発例へスクロール">
            Scroll <ArrowDown size={15} />
          </a>
        </section>
        <aside className={s.consult} data-copy="" aria-label="初回の無料相談">
          <div className={s.inner}>
            <div className={s.advisor}>
              <Image
                className={s.portrait}
                src="/brand/kei-kubota.jpg"
                width={377}
                height={495}
                sizes="86px"
                alt=""
              />
              <div>
                <small>担当エンジニア</small>
                <strong>代表　久保田 慧</strong>
              </div>
            </div>
            <div className={s.agenda}>
              <strong>初回無料のオンライン相談（60分）</strong>
              <p>{focus.meeting}</p>
            </div>
            <a className={s.link} href={booking}>
              <CalendarDays size={18} /> 日程を選ぶ <ArrowUpRight size={16} />
            </a>
          </div>
        </aside>
      </Dive>
      <BusinessLab
        item={item}
        select={(id) => {
          setSelection(undefined);
          setPriority(findBusinessCase(id));
        }}
        contact={(draft) => request('workflow', draft)}
      />
      <section id="services" className={s.specialties} aria-labelledby="service-heading">
        <div className={s.inner}>
          <Kicker>Services</Kicker>
          <h2 id="service-heading">3つのサービス</h2>
          <div className={s.services}>
            {specialties.map(({ icon: Icon, title, need, copy, link, action }) => (
              <article key={title}>
                <h3>
                  <Icon size={22} strokeWidth={1.7} />
                  {title}
                </h3>
                <p className={s.need}>
                  「{need[0]}
                  <br />
                  {need[1]}」
                </p>
                <p>{copy}</p>
                <a className={s.link} href={link}>
                  {action} <ArrowRight size={16} />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section id="samples" className={s.block}>
        <div className={s.inner}>
          <details
            className={s.samples}
            open={samplesOpen}
            onToggle={(e) => setSamplesOpen(e.currentTarget.open)}
          >
            <summary>
              個別の機能を試す　見積作成・返品対応・美容室の接客 <Plus size={18} />
            </summary>
            <Kicker>機能サンプル</Kicker>
            <div style={{ position: 'relative', paddingTop: 36 }}>
              <Workflow
                contact={(draft) => request('workflow', draft)}
                estimate={(index) => setView({ kind: 'estimate', index })}
                selected={job}
                onSelect={(index) => choose(proposals[index].id, 'workflow')}
              />
            </div>
            <p>{offer.outcome}</p>
            <a
              className={s.link}
              href={'/briefs/' + current.id + '.pdf'}
              target="_blank"
              rel="noopener"
            >
              提案書を見る（PDF）
              <FileDown size={16} />
            </a>
          </details>
          <a href="/cases#functions" className={s.link}>
            売上分析・請求書照合など、ほかの機能を見る <ArrowRight size={16} />
          </a>
        </div>
      </section>
      <section id="products">
        {legacy && (
          <IdeaGallery
            onRequest={(idea) =>
              request('ideas', { topic: businessName, plan: idea.id, message: idea.message })
            }
          />
        )}
        <div className={s.works}>
          <div className={s.inner}>
            {casesData.map((item) => (
              <article key={item.id}>
                <div className={s.caseName}>
                  <small>{item.client}</small>
                  <h3>
                    髪を染める前に、
                    <br />
                    仕上がりを見比べる。
                  </h3>
                  <div>
                    {item.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                </div>
                <div className={s.caseText}>
                  <p>
                    「明るめの茶色」と聞いて思い浮かべる色は、人によって違います。そこで、美容師とお客様が同じ画面で髪色を試せるアプリを開発しました。御社のブランドで美容室に提供することもできます。
                  </p>
                  <div>
                    <button
                      className={s.link}
                      onClick={() =>
                        request('case', {
                          topic: businessName,
                          plan: item.plan,
                          message: item.request,
                        })
                      }
                    >
                      自社のアプリ開発を相談する <ArrowRight size={16} />
                    </button>
                    <a className={s.minor} href="/cases#salon">
                      自社製品の詳細 <ArrowUpRight size={14} />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section id="process" className={s.process}>
        <div className={s.inner}>
          <div className={s.steps}>
            <Kicker>Process &amp; fees</Kicker>
            <h2>開発の流れと費用</h2>
            <ol>
              <li>
                <b>01</b>
                <div>
                  <h3>無料相談で、最初に試すことを決める</h3>
                  <p>
                    初回はオンラインで60分。
                    {priority?.ask ?? selection?.ask ?? '作りたいサービスや、解決したい経営課題'}
                    を伺い、試作する機能を一緒に選びます。
                  </p>
                </div>
              </li>
              <li>
                <b>02</b>
                <div>
                  <h3>試作品で効果を確かめる（有料）</h3>
                  <p>
                    {priority
                      ? priority.trial
                      : selection?.id === 'efficiency'
                        ? offers.sales.outcome
                        : (selection?.trial ?? overview.trial)}
                  </p>
                </div>
              </li>
              <li>
                <b>03</b>
                <div>
                  <h3>
                    {product
                      ? 'お客様向けに公開する'
                      : selection
                        ? '社内で使い始める'
                        : 'サービスの公開・社内への導入'}
                  </h3>
                  <p>{priority ? priority.scope[2][1] : focus.deliver}</p>
                </div>
              </li>
            </ol>
            <p>
              <strong>試作と本開発は別々にお見積もりします。</strong>
              <br />
              試作だけのご依頼も承ります。費用と納期は、
              {priority?.factors ?? selection?.factors ?? overview.factors}
              によって変わります。保守費やAIの利用料は別にお知らせします。
            </p>
            <div className={s.priceActions}>
              <button
                type="button"
                className={s.link}
                aria-haspopup="dialog"
                onClick={() => request('process', inquiry)}
              >
                開発費と納期を相談する <ArrowUpRight size={17} />
              </button>
              <a
                className={s.link}
                href={
                  priority
                    ? '/cases#' + priority.id
                    : selection
                      ? '/services?plan=' + selection.id + '#projects'
                      : '/cases'
                }
              >
                開発範囲と納品物を見る <ArrowRight size={17} />
              </a>
              {selection && (product || selection.id === 'efficiency') && (
                <a
                  className={s.link}
                  target="_blank"
                  rel="noopener"
                  href={'/briefs/' + selection.id + '.pdf'}
                  onClick={() => leadEvent('brief_open', 'process', selection.id)}
                >
                  <FileDown size={17} />
                  {product ? '新サービスの開発' : '売上集計の自動化'}の提案書（PDF）
                </a>
              )}
            </div>
          </div>
          <Honu />
        </div>
      </section>
      <div className={s.extras}>
        <div className={s.inner}>
          <h2>自分でつくりたい方へ</h2>
          <div>
            {[
              {
                icon: CodeXml,
                title: '試作のサポート',
                text: '開発者と一緒に、まず1つの機能を試作',
                url: 'build',
              },
              {
                icon: BookOpen,
                title: 'AI家庭教師',
                text: 'Claude Codeのマンツーマンレッスン',
                url: 'learn',
              },
              {
                icon: Headset,
                title: 'AIレスキュー',
                text: '動かない原因を画面共有で一緒に調査',
                url: 'rescue',
              },
            ].map(({ icon: Icon, title, text, url }) => (
              <a key={url} href={'/services#' + url}>
                <Icon size={26} />
                <div>
                  <strong>{title}</strong>
                  <small>{text}</small>
                </div>
                <ChevronRight size={19} />
              </a>
            ))}
          </div>
        </div>
      </div>
      <section className={s.faq} id="faq">
        <div className={s.inner}>
          <div>
            <Kicker>FAQ</Kicker>
            <h2>よくある質問</h2>
          </div>
          <div>
            {questions.map(([question, answer]) => (
              <details key={question}>
                <summary>
                  {question}
                  <Plus size={20} />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <section id="company" className={s.company}>
        <div className={s.coast} data-coast="" aria-hidden="true">
          <div className={s.shore} data-shore="">
            <canvas />
          </div>
          <div className={s.fronds} data-fronds="" />
        </div>
        <div className={s.inner}>
          <div>
            <Kicker>About us</Kicker>
            <h2>
              WaiWaiは、ハワイ語で
              <br />
              「豊かさ」。
            </h2>
            <p>
              たとえば美容室で、前回の記録を探す時間が短くなれば、「この間の髪色、どうでしたか？」と聞く余裕が生まれます。働く人がお客様と向き合える時間を増やしたい。そんな思いを社名に込めました。
            </p>
            <a className={s.film} href="/voyage">
              <Play size={15} fill="currentColor" />
              ホヌと海を旅する <ArrowUpRight size={15} />
            </a>
            <a className={s.fireLink} href="#fire">
              <Flame size={17} /> ファイヤーダンスを見る
            </a>
          </div>
          <dl>
            <div>
              <dt>会社名</dt>
              <dd>WaiWai AI 株式会社</dd>
            </div>
            <div>
              <dt>代表取締役</dt>
              <dd>久保田 慧</dd>
            </div>
            <div>
              <dt>設立</dt>
              <dd>2025年1月23日</dd>
            </div>
            <div>
              <dt>所在地</dt>
              <dd>
                東京都渋谷区道玄坂1丁目10-8
                <br />
                渋谷道玄坂東急ビル 2F-C
              </dd>
            </div>
          </dl>
        </div>
      </section>
      <section className={s.end}>
        <div className={s.inner}>
          <div>
            <Kicker>Contact</Kicker>
            <h2>{focus.question}</h2>
            <p>{focus.personal}</p>
          </div>
          <div>
            <button
              className={s.primary}
              aria-haspopup="dialog"
              onClick={() => request('footer', inquiry)}
            >
              メールで相談する <ArrowRight size={19} />
            </button>
            <a href={booking}>
              <CalendarDays size={17} /> オンライン相談を予約（60分）
            </a>
          </div>
        </div>
      </section>
      <section id="fire" aria-label="浜辺のファイヤーダンス">
        <FireShow />
      </section>
      <footer className={s.foot}>
        <div className={s.inner}>
          <a href="#top">
            <Image
              src="/logo-horizontal.png"
              width={720}
              height={149}
              sizes="160px"
              alt="WaiWai AI トップ"
            />
          </a>
          <nav aria-label="フッター">
            <a href="/services">サービス一覧</a>
            <Link href="/blog" prefetch={false}>
              ブログ
            </Link>
            <a href="/privacy">プライバシーポリシー</a>
            <a href="/commercial-act">特商法表記</a>
          </nav>
          <small>© WaiWai AI Inc.</small>
        </div>
      </footer>
      <dialog
        className={s.dialog}
        ref={dialog}
        aria-labelledby="panel-title"
        onCancel={close}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className={s.sheet}>
          <button className={s.close} onClick={close} aria-label="閉じる">
            <X size={24} />
          </button>
          {view?.kind === 'menu' && (
            <nav className={s.menuList}>
              <h2 id="panel-title">メニュー</h2>
              {navigation.map(([id, label]) => (
                <a key={id} href={'#' + id} onClick={close}>
                  {label} <ArrowDown size={18} />
                </a>
              ))}
              <a href="/services">
                サービス一覧 <ArrowUpRight size={18} />
              </a>
              <a href="/voyage">
                ホヌと海を旅する <Waves size={20} />
              </a>
              <button className={s.primary} onClick={() => request('header', inquiry)}>
                無料で相談する <ArrowRight size={17} />
              </button>
            </nav>
          )}
          {view?.kind === 'estimate' && (
            <Estimate index={view.index} contact={(draft) => request('estimate', draft)} />
          )}
          {view?.kind === 'inquiry' && (
            <>
              <Kicker>Contact</Kicker>
              <h2 id="panel-title">無料相談・お問い合わせ</h2>
              <div className={s.introduction}>
                <Image
                  className={s.portrait}
                  src="/brand/kei-kubota.jpg"
                  width={377}
                  height={495}
                  sizes="64px"
                  alt="代表 久保田 慧"
                />
                <p>
                  ご相談は一言でも大丈夫です。代表の久保田が、最初に試すことや開発費の目安についてメールでお答えします。
                </p>
              </div>
            </>
          )}
          <div className={s.quick} hidden={view?.kind !== 'inquiry'}>
            <Inquiry
              active={view?.kind === 'inquiry'}
              standalone
              entry={view?.kind === 'inquiry' ? view.entry : 'hero'}
              draft={view?.kind === 'inquiry' ? view.draft : undefined}
            />
          </div>
          {view?.kind === 'inquiry' && (
            <a
              className={s.book}
              href={view.draft?.plan ? '/booking?plan=' + view.draft.plan : '/booking'}
            >
              <CalendarDays size={17} />
              日程を選んで話す（初回無料・60分）
              <ArrowUpRight size={15} />
            </a>
          )}
        </div>
      </dialog>
    </div>
  );
}
