import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUpRight, Plus } from 'lucide-react';
import { quoteFactors, serviceNames } from '@/data/quoteFactors';
import { fee, firstMeeting, options, paths } from '@/data/support';
import Projects from './Projects';
import s from './services.module.css';

const projects = {
  consulting:
    'たとえば月に400件、1件15分の見積業務なら、毎月100時間かかります。確認を含めて1件5分に短縮できれば、月に約67時間をほかの仕事に使えます。作業ごとに、このように計算します。',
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
    '業務システムの受託開発',
    '受注や在庫の管理を一本化したい',
    '見積・受注・在庫・出荷管理',
    '/services?plan=sales#projects',
  ],
  [
    '会員制Webサービスの開発',
    '月額制のサービスを始めたい',
    '接客支援・営業研修・会員管理・決済',
    '/services?plan=product#projects',
  ],
  [
    'AI導入支援',
    'AIを現場で使い続けられるようにしたい',
    'AI社員の設計・チャット連携・運用支援',
    '#consulting',
  ],
  [
    '開発の自動化',
    '社内の改修依頼にもっと早く応えたい',
    '修正案・自動テスト・確認用の画面',
    '#development-flow',
  ],
];

export default function ServicesPage() {
  return (
    <div className={s.page}>
      <header className="ww-intro">
        <h1>サービスと料金</h1>
        <p>初回のオンライン相談は60分、無料です。<br />ご依頼の内容に合わせて、費用と納期をお見積もりします。</p>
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
          <div className={s.also}>
            <strong>個別サポート</strong>
            {paths.map((path) => (
              <a href={'#' + path.id} key={path.id}>
                {path.name}
                <ArrowDown size={15} />
              </a>
            ))}
          </div>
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
            <p className={s.label}>03　/　AI consulting</p>
            <h2>AI導入支援</h2>
            <h3>AI社員に任せる仕事を、現場の方と一緒に決めます。</h3>
            <p>
              「商談のあと、日報を書く時間がない」。そんなときは、LINE WORKSに送ったメモから日報を作り、確認後に顧客台帳まで更新する仕組みを試します。導入後も、使われなかった理由を聞き、入力項目や回答の内容を見直します。
            </p>
            <p className={s.result}>
              初回相談は無料です。AIコンサルティングのみのご依頼も承ります。調査する部署の数、システムの連携先、研修や改善の頻度に応じて個別にお見積もりします。
            </p>
            <div className={s.actions}>
              <a href="/contact?plan=office-support#contact-form">
                AIの導入について相談する <ArrowRight size={16} />
              </a>
              <a href="/ai-check">
                作業時間を試算する（無料） <ArrowRight size={16} />
              </a>
            </div>
          </div>
          <div className={s.prices}>
            <details>
              <summary>AI社員とチャットの連携 <Plus size={19} /></summary>
              <p>LINE公式アカウント・LINE WORKS・Slackから在庫の確認や日報作成を頼めます。今の契約や権限を確認し、出荷や社外への送信など、人の承認が必要な操作を決めます。</p>
              <a href="/#ai-office">AI社員の開発例を見る <ArrowRight size={16} /></a>
            </details>
            <details>
              <summary>AIオフィスのデザイン <Plus size={19} /></summary>
              <p>担当ごとの進み具合や、確認を待っている仕事を一覧にします。部屋のレイアウト、キャラクターの人数や動き、仕事の表示方法に応じてお見積もりします。</p>
              <a href="/contact?plan=office-design#contact-form">AIオフィスを相談する <ArrowRight size={16} /></a>
            </details>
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
        <article id="development-flow" className={s.inner}>
          <div className={s.story}>
            <p className={s.label}>04　/　Development</p>
            <h2>開発の自動化</h2>
            <h3>Slackで頼んだ修正を、画面で確認できます。</h3>
            <p>
              社内ツールの小さな改修依頼が、何週間もたまっていませんか。今お使いの開発環境に、AIが修正案を作り、テストを実行する仕組みを組み込みます。
            </p>
            <p className={s.result}>
              初回相談は無料です。環境の構築と保守は個別見積もりです。対象システムの数、既存のテストの有無、承認手順、確認環境の構成で費用が変わります。
            </p>
            <div className={s.actions}>
              <a href="/contact?plan=office-dev#contact-form">
                開発の自動化を相談する <ArrowRight size={16} />
              </a>
            </div>
          </div>
          <div className={s.prices}>
            <h3>例　受注一覧に「未出荷のみ」を追加</h3>
            <div className={s.option}>
              <strong>1　Slackで依頼</strong>
              <p>営業担当が希望を書き込むと、AIが修正箇所を探し、運用中のシステムとは別の場所でプログラムを変更します。</p>
            </div>
            <div className={s.option}>
              <strong>2　自動でテスト</strong>
              <p>未出荷の注文だけが残るか、絞り込みを解除すると全件に戻るかを確認します。失敗した場合は原因と該当箇所を開発担当に知らせます。</p>
            </div>
            <div className={s.option}>
              <strong>3　人が確認して公開</strong>
              <p>営業担当が確認用の画面を操作し、開発担当は変更点とテスト結果を確認。責任者が承認してから本番に反映します。</p>
            </div>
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
            必要な機能と費用を、
            <br />
            開発者に直接相談。
          </h2>
          <div>
            <p>
              新規開発から、今お使いのシステムへのAI導入まで、代表の久保田がご相談を承ります。初回はオンラインで60分、無料です。
            </p>
            <div className={s.actions}>
              <a href="/booking">
                無料相談を予約 <ArrowUpRight size={16} />
              </a>
              <Link href="/#demo">
                開発例を見る <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
