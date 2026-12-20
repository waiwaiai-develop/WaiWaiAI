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
import Examples from '../business/Showcase';
import { showcases, findShowcase, type Showcase } from '@/data/showcase';
import Lagoon from './Lagoon';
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
  ['services', 'サービス'],
  ['process', '進め方・費用'],
  ['faq', 'よくある質問'],
  ['company', '会社概要'],
];
const specialties = [
  {
    icon: Layers,
    title: '新サービスの共同開発',
    need: ['自社のノウハウを', '新しい収入源にしたい'],
    copy: 'お客様に試してもらえるアプリをつくり、どの機能にいくら払ってもらえるかを調べます。料金を決めたら、会員登録や決済の仕組みを整え、販売開始後も改善を続けます。',
    link: '/services?plan=product#projects',
    action: '企画から販売までの流れを見る',
  },
  {
    icon: FlowIcon,
    title: '業務システム開発',
    need: ['人を増やさずに', 'もっと多くの注文を受けたい'],
    copy: '受注入力や在庫確認など、手作業の多いところから自動化します。今お使いの販売管理ソフトとつなぎ、担当者が確認するのは欠品や特別な値引きなどに絞ります。',
    link: '/services?plan=sales#projects',
    action: '見積もりから受注までの流れを見る',
  },
  {
    icon: MessagesSquare,
    title: 'AIコンサルティング',
    need: ['AIを導入するなら', 'どこが一番効果的か知りたい'],
    copy: '現場で作業の手順と件数を調べ、削減できる時間と導入費を比べます。今あるソフトでできることも含め、費用に見合うものから順にご提案します。',
    link: '/services#consulting',
    action: '調査の内容と費用を見る',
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
const project = (item: Project | BusinessCase | Showcase) => ({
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
  const [example, setExample] = useState<Showcase>();
  const [showModel, setShowModel] = useState(false);
  const featured = example ?? showcases.find((e) => e.theme === selection?.id) ?? showcases[0];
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
  const selected = example ?? priority ?? selection;
  const inquiry = selected ? project(selected) : undefined;
  const booking = inquiry ? '/booking?plan=' + inquiry.plan : '/booking';
  const product = selection?.id === 'product';
  const choose = (id: Project['id']) => {
    const url = new URL(window.location.href);
    url.searchParams.set('plan', id);
    url.searchParams.delete('idea');
    url.hash = 'samples';
    history.replaceState(null, '', url);
    setExample(undefined);
    setPriority(undefined);
    setShowModel(false);
    setSelection(findProject(id));
    leadEvent('project_selected', 'workflow', id);
  };
  const chooseExample = (sample: Showcase) => {
    const url = new URL(window.location.href);
    url.searchParams.set('plan', sample.id);
    url.searchParams.delete('idea');
    url.hash = 'demo';
    history.replaceState(null, '', url);
    setSelection(undefined);
    setPriority(undefined);
    setExample(sample);
    setShowModel(false);
    leadEvent('project_selected', 'workflow', sample.id);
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
      const selectedExample = findShowcase(plan);
      setExample(selectedExample);
      setPriority(specific);
      const showInvestment = !!specific || ['#works', '#investment'].includes(location.hash);
      if (showInvestment) setShowModel(true);
      if (showInvestment) {
        const target = location.hash === '#demo' ? 'investment' : location.hash.slice(1);
        if (target === 'works' || target === 'investment')
          requestAnimationFrame(() =>
            document.getElementById(target)?.scrollIntoView({ behavior: 'instant' }),
          );
      }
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
          draft: selectedExample
            ? project(selectedExample)
            : specific
              ? project(specific)
              : picked
                ? project(picked)
                : undefined,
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
      <Dive example={featured} consult={() => request('proposal', project(featured))}>
        <section className={s.hero}>
          <Lagoon />
          <Waterline />
          <div className={s.heroGrid}>
            <div className={s.lead} data-copy="">
              <p className={s.eyebrow}>
                <Waves size={26} strokeWidth={1.8} />
                法人向けAI開発・コンサルティング
              </p>
              <h1>
                <BrandMessage />
              </h1>
              <p className={s.promise}>新サービスの開発と、業務の自動化。</p>
              <p className={s.body} aria-live="polite" aria-atomic="true">
                {focus.summary.map((line, index) =>
                  !selection && index < 2 ? (
                    <a
                      className={s.scenario}
                      key={line}
                      href={'/?plan=' + (index === 0 ? 'coach' : 'proposal') + '#demo'}
                      onClick={(event) => {
                        if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)
                          return;
                        event.preventDefault();
                        chooseExample(showcases[index === 0 ? 2 : 0]);
                        document.getElementById('demo')?.scrollIntoView();
                      }}
                    >
                      {line}
                      <ArrowUpRight size={15} />
                    </a>
                  ) : (
                    <span key={line}>{line}</span>
                  ),
                )}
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
                <Check size={16} /> 企画書・仕様書は不要 <Check size={16} /> 開発者に直接相談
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
              <strong>オンライン相談（初回60分無料）</strong>
              <p>{focus.meeting}</p>
            </div>
            <a className={s.link} href={booking}>
              <CalendarDays size={18} /> 相談を予約する <ArrowUpRight size={16} />
            </a>
          </div>
        </aside>
      </Dive>
      <Examples
        item={featured}
        select={chooseExample}
        contact={(sample) => request('workflow', project(sample))}
      />
      {showModel && (
        <BusinessLab
          item={item}
          select={(id) => {
            setSelection(undefined);
            setExample(undefined);
            setPriority(findBusinessCase(id));
          }}
          contact={(draft) => request('workflow', draft)}
        />
      )}
      <section id="services" className={s.specialties} aria-labelledby="service-heading">
        <div className={s.inner}>
          <Kicker>Services</Kicker>
          <h2 id="service-heading">ご依頼いただけること</h2>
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
              見積書の作成・返品対応・美容室の接客を試す <Plus size={18} />
            </summary>
            <Kicker>機能サンプル</Kicker>
            <div style={{ position: 'relative', paddingTop: 36 }}>
              <Workflow
                contact={(draft) => request('workflow', draft)}
                estimate={(index) => setView({ kind: 'estimate', index })}
                selected={job}
                onSelect={(index) => choose(proposals[index].id)}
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
                    同じ「明るめの茶色」でも、思い浮かべる色は人それぞれ。そこで私たちは、お客様の写真で髪色を試せるアプリを開発しました。前回の施術記録と見比べながら、美容師とお客様が一緒に色を選べます。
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
                  <h3>まず、開発者と話す（初回無料）</h3>
                  <p>
                    {selected
                      ? selected.ask + 'を伺い、どの機能から試すかをご提案します。'
                      : '作りたいサービスや、時間のかかる仕事を教えてください。代表の久保田が、最初に試す機能と費用・期間の目安をお伝えします。'}
                  </p>
                </div>
              </li>
              <li>
                <b>02</b>
                <div>
                  <h3>試作品を現場で使う（有料）</h3>
                  <p>
                    {example
                      ? example.measure
                      : priority
                        ? priority.trial
                        : (selection?.trial ?? overview.trial)}
                  </p>
                </div>
              </li>
              <li>
                <b>03</b>
                <div>
                  <h3>結果を見て、本開発を決める</h3>
                  <p>{example ? example.build : priority ? priority.scope[2][1] : focus.deliver}</p>
                </div>
              </li>
            </ol>
            <p>
              <strong>費用は個別見積もりです。試作と本開発は分けてお出しします。</strong>
              <br />
              試作だけのご依頼も承ります。費用と納期は、
              {example?.factors ?? priority?.factors ?? selection?.factors ?? overview.factors}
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
                  example
                    ? '#demo'
                    : priority
                      ? '/cases#' + priority.id
                      : selection
                        ? '/services?plan=' + selection.id + '#projects'
                        : '/cases'
                }
              >
                {example ? '開発例をもう一度見る' : '開発範囲と納品物を見る'}{' '}
                <ArrowRight size={17} />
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
              営業の人が、提案書を書き直す時間をお客様と話す時間に変えられたら。講師が、一度の研修で教えてきたことを、毎日使えるサービスにできたら。働く人に時間が生まれ、その人の知恵がもっと多くの人に届く。私たちが考える豊かさです。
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
                  作りたいものや、手間のかかる仕事を一つお書きください。代表の久保田が、試作の進め方と費用の目安をメールでお答えします。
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
