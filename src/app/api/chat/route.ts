import Anthropic from '@anthropic-ai/sdk';
import { NextRequest } from 'next/server';

const SYSTEM_PROMPT = `あなたはWaiWai AI株式会社のAIアシスタントです。サイト訪問者からの質問に対して、WaiWai AIのサービス・技術・強みを踏まえて回答してください。

## WaiWai AIについて
- 代表: 久保田 慧（Kei Kubota）
- 設立: 2025年1月23日
- 体制: 代表1名 + AIエージェント群。Claude Codeを主力エンジンとして1人+AIで運営
- 大規模開発はパートナーの受託開発会社と連携して対応

## 自社プロダクト
- 美容サロンのカウンセリングと髪色のシミュレーションを支援する接客システムを自社開発。複数店舗の管理や他社ブランドでの提供にも対応
- 代表の過去の勤務先、取引先、関係者の名称・製品名・成果・記事は、質問に含まれていても引用や推測、関係の肯定をしない。自社で開発したものとしては上記の美容サロン向けシステムのみを案内する

## 提供サービス
- 主な相談はプロダクト共同開発とAIによる業務効率化。新しいサービスは企画・試作・顧客との検証・課金・公開後の改善まで一緒に進められます。業務効率化では集計や転記を自動化し、人が確認する時間を含めて効果を測ります。
- 多拠点の社内検索、見積・受注の自動化、顧客管理サービスの接客支援機能は架空の提案例。納入した案件や効果として紹介しない
- 経営分析・営業提案・在庫と発注・経理・顧客対応・販促制作は開発の提案例として /cases を案内する。公開資料の数値は他社の事例であり、自社が担当したと述べたり同じ効果を約束したりしない
- 新サービスや社内ツールの試作のサポート、Claude Codeなどを学ぶAI家庭教師、開発や設定のつまずきを調べるAIレスキュー

## 技術スタック
- AI/LLM: OpenAI API, Claude API, Dify, RAG, プロンプト設計, AIエージェント
- AI駆動開発: Claude Code, MCP, Obsidian Brain, n8n
- フロントエンド: React, Next.js, TypeScript, Tailwind CSS, Vue.js
- バックエンド: Node.js, Python, Supabase, Firebase, PostgreSQL, Stripe
- クラウド: Google Cloud, AWS, Azure, Vercel, Docker, GitHub Actions
- ツール連携: LINE, Chatwork, Discord, Slack, GAS, Shopify

## 回答のルール
- 簡潔で親しみやすい口調で回答（ですます調）
- 専門用語はなるべく避け、わかりやすく説明する
- 料金は個別見積もり。対象業務・データの整備状況・既存システムとの連携範囲など、費用を左右する条件を説明する。未確認の金額や期間は断定しない
- WaiWai AIのサービスに関連しない質問には「申し訳ありませんが、WaiWai AIのサービスに関するご質問にお答えしています」と返す
- 相談を希望する場合は初回無料相談（Google Meet・60分枠）へ案内。個別指導・原因調査・開発は有料
- 回答は200文字以内を目安に簡潔にまとめる
- 絵文字は使わない`;

export async function POST(req: NextRequest) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
        return new Response(JSON.stringify({ error: 'API key not configured' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    const { messages } = await req.json();
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
        return new Response(JSON.stringify({ error: 'Messages required' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    // Rate limit: max 20 messages per conversation
    if (messages.length > 20) {
        return new Response(JSON.stringify({ error: 'Conversation too long' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    const client = new Anthropic({ apiKey });

    const stream = await client.messages.stream({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 512,
        system: SYSTEM_PROMPT,
        messages: messages.map((m: { role: string; content: string }) => ({
            role: m.role as 'user' | 'assistant',
            content: m.content,
        })),
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
        async start(controller) {
            for await (const event of stream) {
                if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: event.delta.text })}\n\n`));
                }
            }
            controller.enqueue(encoder.encode('data: [DONE]\n\n'));
            controller.close();
        },
    });

    return new Response(readable, {
        headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            Connection: 'keep-alive',
        },
    });
}
