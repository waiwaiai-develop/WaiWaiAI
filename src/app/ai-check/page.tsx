import { shareMetadata } from '@/lib/shareMetadata';
import { origin } from '@/lib/site';
import Check from './Check';

export const metadata = shareMetadata({
  title: 'AI導入診断｜作業時間と人件費の試算・社内提案書',
  description:
    '注文書の入力や見積もりなど、AIで短縮したい作業を選び、件数と時間から月の効果を試算。導入手順や試作の確認項目をまとめたPDFを無料で作れます。登録は不要です。',
  alternates: { canonical: origin + '/ai-check' },
});

export default function Page() {
  return <Check />;
}
