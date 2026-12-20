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
import { findShowcase, type Showcase } from '@/data/showcase';
import Lagoon from './Lagoon';
import BusinessLab from '../business/BusinessLab';
import { caseFor, findBusinessCase, type BusinessCase } from '@/data/businessCases';
import { findIdea } from '@/data/ideas';
import IdeaGallery from './IdeaGallery';
import Honu from './Honu';
import FireShow from '../fire/FireShow';
import Dive from './Dive';
import { Gallery, Salon } from './Examples';
import { offers } from './offers';
import s from './studio.module.css';

const navigation = [
  ['services', 'サービス'],
  ['demo', '開発例'],
  ['process', '進め方・費用'],
  ['faq', 'よくある質問'],
  ['company', '会社概要'],
];
const defaultJob = proposals.findIndex((p) => p.id === 'sales');
const questions = [
  [
    '仕様書がなくても相談できますか？',
    'はい。新サービスなら「誰に、何を提供したいか」、社内の仕事なら「何に時間がかかるか」をお聞かせください。どこにAIを使うのがよいかも一緒に考えます。',
  ],
  [
    '導入効果の調査だけ頼めますか？',
    'はい。現場で仕事の手順と件数を調べ、導入費と削減できる時間を比較します。今のソフトの設定変更だけで済む場合は、その方法をお伝えします。調査費用は事前にお見積もりします。',
  ],
  [
    '今使っているシステムと連携できますか？',
    'ソフト名と、やり取りしたいデータを教えてください。直接連携できるかを確認し、難しい場合はファイルを使った取り込みなどをご提案します。',
  ],
  [
    '顧客情報や社内資料は、どう扱いますか？',
    '初回相談に実際の顧客情報は不要です。開発に資料が必要な場合は、閲覧できる人、保存先、削除時期、外部のAIサービスに送る範囲を事前に取り決めます。',
  ],
  [
    '開発後の運用もお願いできますか？',
    'はい。公開後の不具合対応、利用状況をもとにした機能の改善、社内向けの操作研修も承ります。必要なサポートを伺い、開発費とは別にお見積もりします。',
  ],
];
type View =
  | { kind: 'inquiry'; draft?: RequestDraft; entry: Entry }
  | { kind: 'estimate'; index: number }
  | { kind: 'honu' }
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
  const [legacy, setLegacy] = useState(false);
  const [samplesOpen, setSamplesOpen] = useState(false);
  const [anchor, setAnchor] = useState<{ id: string; hash: string }>();
  const item = priority ?? caseFor(selection?.id);
  const demoIndex = proposals.findIndex((p) => p.id === selection?.id);
  const job = demoIndex < 0 ? defaultJob : demoIndex;
  const [scrolled, setScrolled] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const current = proposals[job];
  const offer = offers[current.id];
  const selected = example ?? priority ?? selection;
  const inquiry = selected ? project(selected) : undefined;
  const booking = inquiry ? '/booking?plan=' + inquiry.plan : '/booking';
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
  const chooseExample = (sample?: Showcase) => {
    const url = new URL(window.location.href);
    if (sample) url.searchParams.set('plan', sample.id);
    else url.searchParams.delete('plan');
    url.searchParams.delete('idea');
    url.hash = 'demo';
    if (!example && sample) history.pushState(null, '', url);
    else history.replaceState(null, '', url);
    setSelection(undefined);
    setPriority(undefined);
    setExample(sample);
    setShowModel(false);
    setSamplesOpen(false);
    setLegacy(false);
    if (sample) leadEvent('project_selected', 'workflow', sample.id);
    if (!sample || !example) {
      requestAnimationFrame(() => {
        const region = document.getElementById('demo');
        region?.scrollIntoView({ behavior: 'instant' });
        region?.focus({ preventScroll: true });
      });
    }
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
      const idea = findIdea(new URLSearchParams(location.search).get('idea'));
      const showInvestment =
        !!specific || (!idea && ['#works', '#investment'].includes(location.hash));
      setShowModel(showInvestment);
      setLegacy(!!idea);
      setSelection(picked);

      const hash = location.hash;
      const targets: Record<string, string> = {
        '#samples': 'samples',
        '#works': idea ? 'products' : 'works',
        '#investment': 'investment',
        '#about': 'company',
      };
      if (hash === '#samples') setSamplesOpen(true);
      setAnchor(targets[hash] ? { id: targets[hash], hash } : undefined);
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
  // Legacy links can target content that only mounts after the URL has been read.
  useEffect(() => {
    if (!anchor) return;
    const frame = requestAnimationFrame(() => {
      if (location.hash === anchor.hash)
        document.getElementById(anchor.id)?.scrollIntoView({ behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, [anchor]);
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
      <div>
        <section id="top" className={s.hero}>
          <Lagoon />
          <Waterline />
          <div className={s.heroGrid}>
            <div className={s.lead}>
              <p className={s.eyebrow}>
                <Waves size={26} strokeWidth={1.8} />
                AIシステム開発・コンサルティング
              </p>
              <h1>
                <BrandMessage />
              </h1>
              <p className={s.body}>
                業務を自動化する社内システムも、
                <br />
                自社ブランドで販売するAIアプリも、
                <br />
                企画から一緒につくります。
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
            <div className={s.heroActions}>
              <div className={s.buttons}>
                <button
                  className={s.primary}
                  aria-haspopup="dialog"
                  onClick={() => request('hero', inquiry)}
                >
                  開発者に相談する <ArrowRight size={20} />
                </button>
                <a className={s.link} href="#demo">
                  開発例を見る <ArrowDown size={17} />
                </a>
              </div>
              <small>
                <Check size={16} /> 初回60分無料 <Check size={16} /> 企画書・仕様書は不要
              </small>
            </div>
          </div>
          <a className={s.scrollCue} href="#services" aria-label="サービスへスクロール">
            Scroll <ArrowDown size={15} />
          </a>
        </section>
        <Dive explore={() => setView({ kind: 'honu' })} />
        <div id="demo" tabIndex={-1} className={s.demo}>
          {showModel ? (
            <BusinessLab
              item={item}
              select={(id) => {
                setSelection(undefined);
                setExample(undefined);
                setPriority(findBusinessCase(id));
              }}
              contact={(draft) => request('workflow', draft)}
            />
          ) : example ? (
            <Examples
              item={example}
              select={chooseExample}
              back={() => chooseExample()}
              contact={(sample) => request('workflow', project(sample))}
            />
          ) : (
            <Gallery select={chooseExample} />
          )}
        </div>
        {(samplesOpen || (selection && job === demoIndex)) && (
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
            </div>
          </section>
        )}
        <section id="products">
          {legacy && (
            <IdeaGallery
              onRequest={(idea) =>
                request('ideas', { topic: businessName, plan: idea.id, message: idea.message })
              }
            />
          )}
          <Salon
            contact={() =>
              request('case', {
                topic: businessName,
                plan: casesData[0].plan,
                message: casesData[0].request,
              })
            }
          />
        </section>
        <section id="process" className={s.process}>
          <div className={s.inner}>
            <div className={s.starter}>
              <Kicker>Process &amp; fees</Kicker>
              <h2>進め方と費用</h2>
              <p>
                試作品を使ってから、
                <br />
                本開発を発注するか決められます。
              </p>
              <div className={s.advisor}>
                <Image
                  className={s.portrait}
                  src="/brand/kei-kubota.jpg"
                  width={377}
                  height={495}
                  sizes="95px"
                  alt="久保田 慧"
                />
                <div>
                  <small>代表取締役・エンジニア</small>
                  <strong>久保田 慧</strong>
                </div>
              </div>
              <p>初回のご相談から設計、開発まで私が担当します。</p>
              <a className={s.link} href={booking}>
                <CalendarDays size={18} /> 無料相談を予約する <ArrowUpRight size={16} />
              </a>
            </div>
            <div className={s.steps}>
              <ol>
                <li>
                  <b>01</b>
                  <div>
                    <h3>
                      オンライン相談<span>初回60分無料</span>
                    </h3>
                    <p>
                      作りたいサービスや、手間のかかる仕事を教えてください。最初に試す機能と、費用・期間の目安をお伝えします。
                    </p>
                  </div>
                </li>
                <li>
                  <b>02</b>
                  <div>
                    <h3>
                      試作と検証<span>有料</span>
                    </h3>
                    <p>
                      試作品を現場や見込み客に使ってもらいます。作業時間はどれだけ減ったか、有料でも使いたいか。結果をまとめてお渡しします。
                    </p>
                  </div>
                </li>
                <li>
                  <b>03</b>
                  <div>
                    <h3>
                      本開発と運用<span>有料</span>
                    </h3>
                    <p>
                      試作で分かった改善点を反映し、社内での利用開始やアプリの販売開始まで担当します。公開後の保守や機能追加も承ります。
                    </p>
                  </div>
                </li>
              </ol>
              <h3>試作と本開発は、それぞれ個別見積もりです。</h3>
              <p>
                費用は、
                {selected?.factors ?? '開発する機能の数、既存システムとの連携、データ整備の範囲'}
                によって変わります。保守費とAIの利用料も分けてお伝えします。
              </p>
              <div className={s.priceActions}>
                <button
                  type="button"
                  className={s.link}
                  aria-haspopup="dialog"
                  onClick={() => request('process', inquiry)}
                >
                  費用と納期を相談する <ArrowUpRight size={17} />
                </button>
                <a className={s.link} href="/services">
                  サービス別の見積もり条件 <ArrowRight size={17} />
                </a>
              </div>
            </div>
          </div>
        </section>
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
              <details>
                <summary>
                  社内での開発も支援していますか？
                  <Plus size={20} />
                </summary>
                <p>
                  はい。Claude
                  Codeの使い方を個別に学べる「AI家庭教師」と、作りかけのアプリの不具合を一緒に調べる「AIレスキュー」があります。どちらも有料です。
                </p>
                <a href="/services#learn" className={s.link}>
                  個別サポートの内容を見る
                  <ArrowUpRight size={16} />
                </a>
              </details>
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
                書類に向き合う時間が減り、お客様と話せる時間が増える。教室でしか伝えられなかった技術が、遠くの人にも届く。AIを使って、そんな豊かさを増やしたいと考えています。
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
              <h2>何をつくるか、一緒に考えます。</h2>
              <p>
                「注文が増えて入力が追いつかない」「研修をアプリで販売したい」。そんな一言から、最初に試すことと費用の目安をお伝えします。
              </p>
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
                <CalendarDays size={17} /> オンライン相談を予約（初回60分無料）
              </a>
            </div>
          </div>
        </section>
        <section id="fire" aria-label="浜辺のファイヤーダンス">
          <FireShow />
        </section>
      </div>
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
            <a href="/cases">開発例一覧</a>
            <a href="/services#learn">AI家庭教師</a>
            <a href="/services#rescue">AIレスキュー</a>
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
          {view?.kind === 'honu' && (
            <section className={s.model}>
              <h2 id="panel-title">海を泳ぐホヌ</h2>
              <Honu />
            </section>
          )}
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
              <h2 id="panel-title">開発者に無料相談</h2>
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
                  担当エンジニアの久保田です。進め方と費用の目安を、オンラインかメールでお伝えします。
                </p>
              </div>
            </>
          )}
          <div className={s.quick} hidden={view?.kind !== 'inquiry'}>
            <Inquiry
              active={view?.kind === 'inquiry'}
              standalone
              reserve={(plan) => (
                <a className={s.book} href={plan ? '/booking?plan=' + plan : '/booking'}>
                  <CalendarDays size={17} />
                  日程を選んで予約する（60分）
                  <ArrowUpRight size={15} />
                </a>
              )}
              entry={view?.kind === 'inquiry' ? view.entry : 'hero'}
              draft={view?.kind === 'inquiry' ? view.draft : undefined}
            />
          </div>
        </div>
      </dialog>
    </div>
  );
}
