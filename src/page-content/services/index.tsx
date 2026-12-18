import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUpRight, Plus, Waves } from 'lucide-react';
import { quoteFactors, serviceNames } from '@/data/quoteFactors';
import { fee, firstMeeting, options, paths } from '@/data/support';
import Projects from './Projects';
import s from './services.module.css';

const projects = {
  consulting:
    'たとえば月に400件、1件15分の見積業務なら、毎月100時間かかります。確認を含めて1件5分に短縮できれば、月に約67時間をほかの仕事に使えます。こうした試算を業務ごとに行います。',
  development:
    '社内の質問に答えるチャットなら、どの資料を読ませるか、どんな場合に担当者へ引き継ぐかを決めます。社内の開発チームに設計を引き継ぐこともできます。',
  automation:
    '日報をスプレッドシートに集計してチャットで知らせるなど、今お使いのソフトを組み合わせる方法を調べます。追加の開発や契約が必要な場合は、費用をお知らせします。',
  training:
    '営業チームなら、商談メモを使って提案書を作るところまで練習します。入力してはいけない情報や、お客様に送る前の確認手順も一緒に決めます。',
};
const projectKeys = Object.keys(projects) as Array<keyof typeof projects>;
const services = [
  [
    '新サービスの開発',
    '自社のノウハウをアプリにしたい',
    '試作・会員登録・決済・公開',
    '/services?plan=product#projects',
  ],
  [
    '業務の自動化',
    '見積もりや集計の手間を減らしたい',
    '見積作成・売上集計・社内検索',
    '/services?plan=sales#projects',
  ],
  [
    'AI導入の相談',
    '費用に見合う効果があるか知りたい',
    '費用対効果の試算・ツール選び・研修',
    '#consulting',
  ],
];

export default function ServicesPage() {
  return (
    <div className={s.page}>
      <header className={s.hero}>
        <Image priority unoptimized fill alt="" src="/voyage/breeze.webp" className={s.coast} />
        <div className={s.inner}>
          <p className={s.label}>
            <Waves size={26} strokeWidth={1.3} /> Services &amp; Fees
          </p>
          <h1>サービスと料金</h1>
          <p>
            初回はオンラインで60分、無料でご相談いただけます。
            <br />
            ご依頼の内容に合わせて、費用と納期を個別にお見積もりします。
          </p>
        </div>
      </header>
      <div className={s.inner}>
        <nav className={s.list} aria-label="サービスと料金の比較">
          {services.map(([title, need, detail, href], i) => (
            <a href={href} key={title}>
              <span className={s.number}>0{i + 1}</span>
              <span className={s.headline}>
                <small>{need}</small>
                {title}
              </span>
              <span className={s.breakdown}>
                <span>
                  <small>{detail}</small>
                  <b>個別見積もり</b>
                </span>
              </span>
              <ArrowDown size={18} />
            </a>
          ))}
          {paths.map((path, i) => (
            <a key={path.id} href={'#' + path.id}>
              <span className={s.number}>0{i + 1 + services.length}</span>
              <span className={s.headline}>
                <small>{path.lead}</small>
                {path.name}
              </span>
              <span className={s.breakdown}>
                {options
                  .filter((item) => item.path === path.id)
                  .map((option) => (
                    <span key={option.id}>
                      <small>{option.unit}</small>
                      <b>{option.price ? fee(option) : option.name}</b>
                    </span>
                  ))}
              </span>
              <ArrowDown size={18} />
            </a>
          ))}
        </nav>
        <div className={s.intro}>
          <p>{firstMeeting}</p>
          <a href="/booking">
            初回相談を予約 <ArrowUpRight size={17} />
          </a>
        </div>
      </div>
      <Projects />
      <div className={s.details}>
        <article id="consulting" className={s.inner}>
          <div className={s.story}>
            <p className={s.label}>03　/　Consulting &amp; training</p>
            <h2>AI導入の相談</h2>
            <h3>どの業務から始めると、費用に見合う？</h3>
            <p>
              現場の方に普段の手順を伺い、作業ごとにかかる時間と件数を調べます。自動化した場合の費用と短縮できる時間を一覧にして、取り組む順番をご提案します。
            </p>
            <p className={s.result}>
              初回相談は無料です。調査・分析の費用は、対象の部署数、業務の数、打ち合わせの頻度に応じてお見積もりします。調査だけのご依頼も承ります。
            </p>
            <div className={s.actions}>
              <a href="/contact?service=consulting#contact-form">
                AIの導入について相談する <ArrowRight size={16} />
              </a>
            </div>
          </div>
          <div className={s.prices}>
            {projectKeys.map((key) => (
              <details key={key}>
                <summary>
                  {serviceNames[key]} <Plus size={19} />
                </summary>
                <p>{projects[key]}</p>
                <h4>費用を左右する条件</h4>
                <p>{quoteFactors[key]}</p>
                <a href={'/contact?service=' + key + '#contact-form'}>
                  このサービスを相談する <ArrowRight size={16} />
                </a>
              </details>
            ))}
          </div>
        </article>
        {paths.map((path, i) => (
          <article key={path.id} id={path.id} className={s.inner}>
            <div className={s.story}>
              <p className={s.label}>
                0{i + 1 + services.length}　/　{path.label}
              </p>
              <h2>{path.name}</h2>
              <h3>{path.example}</h3>
              <p>{path.approach}</p>
              <p className={s.result}>{path.result}</p>
            </div>
            <div className={s.prices}>
              {options
                .filter((item) => item.path === path.id)
                .map((option) => (
                  <div className={s.option} key={option.id}>
                    <div>
                      <h3>{option.name}</h3>
                      <strong>{fee(option)}</strong>
                    </div>
                    <small>{option.unit}</small>
                    <p>{option.scope}</p>
                    <div className={s.actions}>
                      <a
                        href={'/contact?plan=' + option.id + '#contact-form'}
                        aria-label={option.name + 'についてメールで相談'}
                      >
                        メールで相談 <ArrowRight size={16} />
                      </a>
                      <a
                        href={'/booking?plan=' + option.id}
                        aria-label={option.name + 'について無料相談を予約'}
                      >
                        無料相談を予約 <ArrowUpRight size={16} />
                      </a>
                    </div>
                  </div>
                ))}
              {options.some((item) => item.path === path.id && !item.price) && (
                <p className={s.note}>費用は{path.factors}で変わります。</p>
              )}
              <p className={s.note}>{path.terms}</p>
            </div>
          </article>
        ))}
      </div>
      <section className={s.end}>
        <div className={s.inner}>
          <h2>
            今お使いのソフトで
            <br />
            できることも調べます
          </h2>
          <div>
            <p>
              ソフトの名前と今の手順をお聞かせください。設定を変えて対応できることと、新たに開発が必要な部分をお伝えします。
            </p>
            <div className={s.actions}>
              <a href="/booking">
                無料相談を予約 <ArrowUpRight size={16} />
              </a>
              <Link href="/#demo">
                業務デモを試す <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
