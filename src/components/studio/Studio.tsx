'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDown,
  CalendarDays,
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
import Office from './Office';
import BrandMessage from '../BrandMessage';
import { Gallery, Salon } from './Examples';
import { offers } from './offers';
import s from './studio.module.css';

const navigation = [
  ['ai-office', 'AI社員'],
  ['demo', '開発例'],
  ['services', 'サービス'],
  ['salon', '自社開発実績'],
  ['process', '進め方・費用'],
  ['company', '会社概要'],
];
const defaultJob = proposals.findIndex((p) => p.id === 'sales');
const questions = [
  [
    '仕様書がなくても見積もりを頼めますか？',
    'はい。今の作業手順や利用人数、使っているソフトを伺い、費用の目安をお伝えします。正式なお見積もりは、必要な機能や連携先を確認してからお出しします。',
  ],
  [
    'どのくらい時間が減るか、調べるだけでも頼めますか？',
    'はい。今の作業時間や件数を調べ、どれくらい時間が減りそうか、費用はいくらかをお伝えします。今のソフトの設定変更だけで済む場合は、その方法をお伝えします。調査費用は事前にお見積もりします。',
  ],
  [
    '今のソフトはそのまま使えますか？',
    'ソフト名と、そこに何を入力しているかを教えてください。自動で入力できるか、まとめてファイルから取り込めるかを調べます。',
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
              sizes="134px"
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
            無料相談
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
          <h1>
            <small>業務システムの受託開発・AI導入支援</small>
            あなたの会社に、<em>AI社員を。</em>
          </h1>
          <p>
            LINEやSlackで、在庫確認も日報作成も。
            <br />
            開発から導入後の改善まで、<wbr />お任せください。
          </p>
          <div className={s.actions}>
            <button
              className={s.primary}
              aria-haspopup="dialog"
              onClick={() => request('hero', inquiry)}
            >
              無料で相談する
            </button>
            <a href="#ai-office">AI社員を見る</a>
          </div>
          <div className={s.stage}>
            <Lagoon />
            <div className={s.art} data-shell="">
              <Image
                priority
                unoptimized
                src="/voyage/office-honu.webp"
                width={1402}
                height={1122}
                alt="ガラスのホヌの甲羅に広がる、ヤシの木と働く人たちのオフィス"
              />
            </div>
          </div>
        </section>
        <Office
          contact={({ id, message }) =>
            request('office', { topic: businessName, plan: id, message })
          }
        />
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
                <strong>機能サンプル</strong>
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
        <Dive explore={() => setView({ kind: 'honu' })} />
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
              <h2>進め方と費用</h2>
              <p>
                現場で試作品を使ってから、
                <br />
                本開発に進むか決められます。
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
              <p>開発を担当する久保田に直接ご相談いただけます。メールだけのご相談も承ります。</p>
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
                      ご相談<span>オンラインは初回60分無料</span>
                    </h3>
                    <p>
                      「在庫を確認するたびに倉庫に電話している」など、今の業務で困っていることをお聞かせください。解決方法と費用、納期の目安をお伝えします。
                    </p>
                  </div>
                </li>
                <li>
                  <b>02</b>
                  <div>
                    <h3>
                      試作・検証<span>有料</span>
                    </h3>
                    <p>
                      在庫管理なら、まずは一つの倉庫に絞って在庫照会の画面を作ります。ほかの注文で取り置いた分を除いて、いま出荷できる数が合うかを確かめます。
                    </p>
                  </div>
                </li>
                <li>
                  <b>03</b>
                  <div>
                    <h3>
                      開発・導入・保守<span>有料</span>
                    </h3>
                    <p>
                      試作の結果をもとに、対象の倉庫や必要な機能を決めて開発します。データの移行や社員向けの操作説明、導入後の保守・改修も承ります。
                    </p>
                  </div>
                </li>
              </ol>
              <h3>費用はどこで変わりますか？</h3>
              <p>
                {selected
                  ? `開発費は、${selected.factors}によって変わります。`
                  : '在庫を毎朝Excelから取り込む場合と、受注のたびに販売管理システムと連携して更新する場合では、開発にかかる日数が変わります。'}
                試作費と本開発の費用は別々にお見積もりします。保守費やAIの利用料など、毎月かかる費用もお伝えします。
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
                  料金の決まり方を見る <ArrowRight size={17} />
                </a>
              </div>
            </div>
          </div>
        </section>
        <section className={s.faq} id="faq">
          <div className={s.inner}>
            <div>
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
              <h2>
                <BrandMessage />
              </h2>
              <p>
                WaiWai AI 株式会社（WaiWaiAI）は、東京・渋谷で業務システムの受託開発とAI導入支援を行っています。ハワイ語で「豊かさ」を意味する社名には、事務作業を減らし、お客様と向き合う時間を増やしたいという思いを込めています。
              </p>
              <a className={s.film} href="/company">
                会社情報・代表紹介 <ArrowUpRight size={15} />
              </a>
              <a className={s.fireLink} href="/voyage">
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
              <h2>システム開発・AI導入のご相談</h2>
              <p>
                「今の販売管理ソフトを使って、LINEから在庫を調べられますか？」など、やりたいことをお聞かせください。開発担当の久保田が、実現方法と費用の目安をメールでお答えします。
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
            <a href="/company">会社概要</a>
            <a href="/services">サービス・料金</a>
            <a href="/cases">開発例一覧</a>
            <a href="#faq">よくある質問</a>
            <a href="/services#learn">AI家庭教師</a>
            <a href="/services#rescue">AIレスキュー</a>
            <Link href="/blog" prefetch={false}>
              ブログ
            </Link>
            <a href="/contact">お問い合わせ</a>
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
              <h2 id="panel-title">システム開発・AI導入のご相談</h2>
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
                  仕様書は不要です。改善したい業務をお聞かせください。開発担当の久保田が、進め方と費用の目安をメールでお答えします。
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
                  オンライン相談を予約（初回60分無料）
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
