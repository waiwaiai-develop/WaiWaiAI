# WaiWai AI　ファイヤーダンス

## HTMLを使う場合
`fire-dance.html` を単体で開けます。背景・炎・踊り手・再生ボタンを含む無音版です。外部通信はありません。自社システムの静的配信先にこの1ファイルを置き、次の例のパスを設置場所に合わせます。

```html
<iframe src="/fire-dance.html" title="ワイキキのファイヤーダンス"
  loading="lazy" style="width:100%;height:clamp(380px,55vw,790px);border:0;display:block"></iframe>
```

## Reactで組み込む場合
- `src/components/fire/` と `public/voyage/` を同じ配置でコピーします。
- React、TypeScript、CSS Modules、lucide-react を使います。サイト本体では React 19 と lucide-react 0.575 を使用しています。
- 背景のパスは `fire.module.css` の `/voyage/twilight.webp` と `/voyage/twilight-phone.webp` です。サブディレクトリでの公開時はパスを調整してください。
- 標準表示は `<FireShow />`、親要素に合わせる場合は高さのある `position: relative` の中に `<FireShow voyage />` を置きます。
- 公式サイトの旅ページの音楽とナビゲーションは含めていません。

```tsx
import FireShow from './components/fire/FireShow';
export default function Scene() {
  return <FireShow />;
}
```

## 表示例
- https://www.waiwaiai.com/#fire
- https://www.waiwaiai.com/voyage#fire

[公式サイトのソース](https://github.com/waiwaiai-develop/WaiWaiAI/tree/site-hawaii)からダンスのコンポーネントと背景を取り出し、単体HTMLを追加しました。
