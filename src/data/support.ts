import { officeCases, officeDesign, officeSupport } from './office';
import { findShowcase } from './showcase';
import { findBusinessCase } from './businessCases';
import { findIdea } from './ideas';
import { businessName, findProject } from './proposals';

export const paths = [
  {
    id: 'build',
    name: '試作のサポート',
    label: 'Build together',
    lead: 'まずは一つの機能を試したい',
    example: '「商談のメモから、見積書を作れない？」',
    approach:
      '見積書を一枚見せてください。まずはメモを貼ると品目と数量が入る画面をつくります。実際に触ってみて、金額は誰が確認するか、どこまで自動にするかを一緒に決めます。',
    result:
      '試作品と、実際に使って分かった修正点をお渡しします。社内で使い始める前に必要な作業もお伝えします。',
    terms: '本番への導入、外部システム連携、保守は別途お見積もりします。',
    factors: '試したい機能の数、データの形式、既存ツールとの連携範囲',
  },
  {
    id: 'learn',
    name: 'AI家庭教師',
    label: 'Learn one-on-one',
    lead: 'Claude Codeを基礎から習いたい',
    example: '「毎週の売上集計を、自分で自動化したい」',
    approach:
      'Claude Codeの準備からマンツーマンで進めます。ご自身のパソコンで、売上のサンプルを読み込み、店舗別の集計を指示し、元の表と数字を照らし合わせます。',
    result:
      'レッスンで使った指示文と手順を、翌週の集計に使えます。初期設定や基本操作だけでも受講できます。',
    terms:
      '開発の発注は不要です。Claude Codeの利用に必要なアカウントや利用料は受講者のご負担です。',
    factors: '受講人数と回数、環境設定の範囲、実務に合わせた教材の準備',
  },
  {
    id: 'rescue',
    name: 'AIレスキュー',
    label: 'Get unstuck',
    lead: 'AIでつくり始めたけど、動かない',
    example: '「昨日まで動いていた集計が、急に止まった」',
    approach:
      '画面共有で、最後に動いたときから何が変わったかを一緒に確認します。例えば表の列名が変わったなら、該当する処理を見直し、サンプルで再実行します。',
    result:
      '試した手順と分かったことをお渡しします。原因を特定できなかった場合は、次に何を調べればよいかもお伝えします。',
    terms:
      '事前のご予約が必要です。時間内に解決できない場合があります。追加の作業が必要なときは、先に費用をご相談します。',
    factors: '相談内容の件数、調査する環境、修正作業の範囲',
  },
] as const;

export type PathId = (typeof paths)[number]['id'];

export interface SupportOption {
  id: string;
  path: PathId;
  name: string;
  unit: string;
  price?: number;
  scope: string;
  message: string;
}

export const options: SupportOption[] = [
  {
    id: 'prototype',
    path: 'build',
    name: '試作と改善',
    unit: '月1テーマ・計12時間まで',
    scope: 'まず一つの機能に絞り、試作と改善を繰り返します。打ち合わせの時間も含みます。',
    message: 'まずは一つの機能を試作したいです。どのくらいの期間と費用がかかりますか？',
  },
  {
    id: 'lesson',
    path: 'learn',
    name: '単発レッスン',
    unit: '1名・1回90分',
    scope: '初期設定、指示の出し方、変更点の確認など、習いたいところから始められます。',
    message: 'AI家庭教師の単発レッスンで、Claude Codeの使い方を教わりたいです。',
  },
  {
    id: 'coaching',
    path: 'learn',
    name: '継続レッスン',
    unit: '1名・月4回・各60分',
    scope: '自分の仕事を題材に、作り方、試し方、直し方を繰り返し練習します。',
    message: 'AI家庭教師の継続レッスンで、Claude Codeを使った業務の自動化を学びたいです。',
  },
  {
    id: 'troubleshooting',
    path: 'rescue',
    name: '単発の技術相談',
    unit: '1件・60分',
    scope: '今困っている一つの問題に絞り、画面共有で原因を調べて対処を試します。',
    message: 'AIレスキューで、作業が止まっている原因と対処方法を一緒に確認したいです。',
  },
];

export function fee(option: SupportOption) {
  return option.price ? option.price.toLocaleString('ja-JP') + '円（税込）' : '個別見積もり';
}

export const starters = [
  {
    id: 'automation',
    label: '手入力を減らしたい',
    message:
      '同じ内容を何度も入力しています。今使っているソフトのまま、手入力を減らせますか？',
  },
  {
    id: 'application',
    label: '業務システム開発',
    message:
      'Excelで管理している受注と在庫を、営業と倉庫で共有できるようにしたいです。開発にかかる費用と期間を教えてください。',
  },
  {
    id: 'consulting',
    label: 'AI導入',
    message: '今の仕事のどこにAIを使えるか知りたいです。かかる費用と、どのくらい時間が減るかを調べてもらえますか？',
  },
];

export function findOption(id?: string | null) {
  if (id === 'ai-check') return {
    id, path: 'business' as const, message: 'AI導入診断を見て、試作の進め方と費用を相談したいです。',
  };
  const office = [officeDesign, officeSupport, ...officeCases].find((item) => item.id === id);
  if (office) return { id: office.id, path: 'business' as const, message: office.message };
  const starter = starters.find((item) => item.id === id);
  if (starter) return { ...starter, path: 'business' as const };
  const proposal = findProject(id);
  if (proposal) return { id: proposal.id, path: 'business' as const, message: proposal.message };
  const idea = findShowcase(id) ?? findBusinessCase(id) ?? findIdea(id);
  if (idea) return { id: idea.id, path: 'business' as const, message: idea.message };
  return options.find((option) => option.id === id);
}

export function pathName(id: PathId | 'business') {
  if (id === 'business') return businessName;
  return paths.find((item) => item.id === id)!.name;
}

export const firstMeeting =
  '初回のご相談は無料です。個別指導や原因の調査、開発は有料です。費用をお伝えし、ご依頼をいただいてから始めます。';
