import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, Waves } from 'lucide-react';
import { showcases, type Showcase } from '@/data/showcase';
import { leadEvent } from '@/lib/leadEvents';
import s from './examples.module.css';

export function Gallery({ select }: { select: (item: Showcase) => void }) {
  return (
    <section className={s.gallery} aria-labelledby="examples-heading">
      <div className={s.heading}>
        <div>
          <p className={s.kicker}>
            <Waves size={21} />
            Examples
          </p>
          <h2 id="examples-heading">開発例</h2>
        </div>
        <p>架空のデータで操作を試せます。</p>
      </div>
      <div className={s.rows}>
        {showcases.map((item) => (
          <article key={item.id}>
            <div className={s.picture} aria-hidden="true">
              <div />
            </div>
            <p className={s.sector}>{item.sector}</p>
            <h3>
              {item.headline[0]}
              <br />
              {item.headline[1]}
            </h3>
            <p className={s.caption}>{item.summary}</p>
            <a
              href={'/?plan=' + item.id + '#demo'}
              aria-label={item.title + 'のデモを見る'}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
                event.preventDefault();
                select(item);
              }}
            >
              デモを見る <ArrowRight size={18} />
            </a>
          </article>
        ))}
      </div>
      <div className={s.more}>
        <a className={s.check} href="/ai-check">
          <span><b>自社の仕事なら、月に何時間減らせる？</b>
            無料のAI導入診断で試算する <ArrowRight size={16} />
          </span>
        </a>
        <a href="/cases">
          契約更新・在庫管理など、ほかの開発例 <ArrowUpRight size={17} />
        </a>
      </div>
    </section>
  );
}

const colors = ['ダークブラウン', 'ハニーベージュ', 'ローズブラウン'];

export function Salon({ contact }: { contact: () => void }) {
  const [selected, setSelected] = useState(1);
  return (
    <article className={s.salon}>
      <div className={s.product}>
        <div className={s.story}>
          <p className={s.kicker}>
            <Waves size={21} />
            自社開発のアプリ
          </p>
          <h2>
            髪を染める前に、
            <br />
            仕上がりを見比べる。
          </h2>
          <p>「もう少し明るく」と言われたとき、美容師とお客様が思い浮かべる色は同じでしょうか。</p>
          <p>
            私たちは、お客様の写真で髪色を試せる美容室向けのアプリを開発しました。前回の施術記録を見ながら、一緒に仕上がりを決められます。
          </p>
        </div>
        <div className={s.preview}>
          <figure>
            <div className={s.comparison}>
              <div role="img" aria-label="元の髪色、ダークブラウン">
                <span>元の髪色</span>
              </div>
              <div role="img" aria-label={'選択した髪色、' + colors[selected]}>
                {colors.map((color, i) => (
                  <i key={color} data-active={selected === i} />
                ))}
                <span aria-live="polite">{colors[selected]}</span>
              </div>
            </div>
            <div role="group" className={s.colors} aria-label="仕上がりの色を選ぶ">
              {colors.map((color, i) => (
                <button
                  key={color}
                  type="button"
                  aria-pressed={selected === i}
                  onClick={() => {
                    setSelected(i);
                    leadEvent('idea_demo', 'case', 'product');
                  }}
                >
                  <span>{i === selected && <Check size={16} />}</span>
                  {color}
                </button>
              ))}
            </div>
          </figure>
          <p>色を選ぶと右の写真が変わります。掲載用のサンプル画像です。</p>
        </div>
        <div className={s.productLinks}>
          <button type="button" onClick={contact} aria-haspopup="dialog">
            自社のアプリ開発を相談する <ArrowRight size={18} />
          </button>
          <a href="/cases#salon">
            自社ブランドでの提供について <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </article>
  );
}
