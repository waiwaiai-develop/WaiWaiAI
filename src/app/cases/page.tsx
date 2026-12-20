import type { Metadata } from 'next';
import { ArrowRight, ArrowUpRight, Plus, Waves } from 'lucide-react';
import { businessCases } from '@/data/businessCases';
import CaseBoard from '@/components/business/CaseBoard';
import { Scope } from '@/components/business/BusinessLab';
import { casesData } from '@/data/casesData';
import { ideas } from '@/data/ideas';
import IdeaScreen from '@/components/studio/IdeaScreen';
import SourceNote from '@/components/studio/SourceNote';
import s from './cases.module.css';

export const metadata: Metadata = {
  title: '事業別の開発例｜保守契約の更新・多店舗の在庫配分・月額サービスの共同開発',
  description:
    '営業の提案漏れを防ぐシステム、全店の在庫配分、月額サービスの共同開発。試作から全社展開まで、開発範囲と採算の考え方をご紹介します。',
  alternates: { canonical: '/cases' },
};

export default function CasesPage() {
  const salon = casesData[0];
  return (
    <div className={s.directory}>
      <header className={s.cover}>
        <div className={s.inner}>
          <p>
            <Waves size={24} />
            業務システム・サービス開発
          </p>
          <h1>事業別の開発例</h1>
          <p>
            1支店での試作から全社への導入まで、どんな仕組みが必要になるのか。
            <br />
            架空の3社を例に、開発する機能と費用の決まり方をご紹介します。
          </p>
        </div>
      </header>
      <div className={s.inner}>
        <nav className={s.projects} aria-label="開発例を選ぶ">
          {businessCases.map((item) => (
            <a key={item.id} href={'#' + item.id}>
              {item.label}
            </a>
          ))}
        </nav>
        {businessCases.map((item, i) => (
          <section
            key={item.id}
            className={s.enterprise}
            id={item.id}
            aria-labelledby={item.id + '-heading'}
          >
            <div className={s.example}>
              <div className={s.description}>
                <span>
                  0{i + 1}　／　{item.sector}
                </span>
                <h2 id={item.id + '-heading'}>
                  {item.headline[0]}
                  <br />
                  {item.headline[1]}
                </h2>
                <p>{item.problem}</p>
                <p>{item.solution}</p>
              </div>
              <CaseBoard id={item.id} />
            </div>
            <Scope item={item} />
            <div className={s.links}>
              <a className={s.consult} href={'/contact?plan=' + item.id + '#contact-form'}>
                {item.cta}
                <ArrowRight size={17} />
              </a>
              <a href={'/?plan=' + item.id + '#works'}>
                開発費の回収期間を試算する
                <ArrowUpRight size={16} />
              </a>
            </div>
          </section>
        ))}
        <h2 id="functions" className={s.functions}>
          業務ごとの機能サンプル
        </h2>
        <nav className={s.nav} aria-label="仕事別の活用例">
          {ideas.map((i) => (
            <a key={i.id} href={'#' + i.id}>
              {i.label}
            </a>
          ))}
        </nav>
        {ideas.map((i, n) => (
          <section key={i.id} id={i.id} className={s.row} aria-labelledby={i.id + '-heading'}>
            <div className={s.description}>
              <span>
                0{n + 1}　／　{i.label}
              </span>
              <h2 id={i.id + '-heading'}>
                {i.headline[0]}
                <br />
                {i.headline[1]}
              </h2>
              <p>{i.offer}</p>
            </div>
            <IdeaScreen idea={i} />
            <div className={s.next}>
              <details>
                <summary>
                  導入前の検証方法と参考事例 <Plus size={17} />
                </summary>
                <p>{i.trial}</p>
                <SourceNote idea={i} />
              </details>
              <a href={'/contact?plan=' + i.id + '#contact-form'} className={s.consult}>
                {i.cta} <ArrowRight size={17} />
              </a>
            </div>
          </section>
        ))}
        <p className={s.disclosure}>
          画面例は架空データを使った操作デモです。公開事例の数値は各社が公表した条件に基づきます。導入効果は業務やデータによって異なります。
        </p>
      </div>
      <section id="salon" className={s.salon}>
        <div className={s.inner}>
          <span>WaiWai AI の自社開発アプリ</span>
          <h2>{salon.project}</h2>
          <p>
            美容師とお客様が、同じ写真で髪色を見比べるアプリです。このアプリをベースに、貴社のブランドで美容室向けのサービスを提供できます。
          </p>
          <dl className={s.terms}>
            <div>
              <dt>接客で使える機能</dt>
              <dd>髪色のシミュレーション、前回の施術記録の確認、店舗ごとの顧客管理</dd>
            </div>
            <div>
              <dt>ご相談いただけること</dt>
              <dd>ブランド名や画面の変更、独自の提案メニューの追加、既存の会員システムとの連携</dd>
            </div>
            <div>
              <dt>費用と提供条件</dt>
              <dd>
                対象店舗数、変更する機能や画面、連携先、保守の範囲を伺い、個別にお見積もりします。
              </dd>
            </div>
          </dl>
          <a href="/contact?plan=product#contact-form" className={s.consult}>
            自社ブランドでの提供を相談する <ArrowRight size={17} />
          </a>
        </div>
      </section>
    </div>
  );
}
