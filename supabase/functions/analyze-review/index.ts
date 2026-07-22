// Reference implementation only — NOT deployed or exercised by this repo.
// The running app uses src/lib/ai/mockAdapter.ts instead. Swap
// src/lib/ai/index.ts's `aiAdapter` for one that calls this endpoint (via
// fetch, with the user's Supabase session) once a real OPENAI_API_KEY is
// configured as a Supabase Edge Function secret. See docs/AI_GENERATION.md.
//
// Invariants this function must keep:
// - OPENAI_API_KEY / SUPABASE_SERVICE_ROLE_KEY only ever read from
//   Deno.env here — never sent to or accepted from the client.
// - The client only sends { workTypeLabel, title, reviewText }; the review
//   text itself is not logged (CLAUDE.md 보안 규칙).
// - The OpenAI response is parsed against the same schema as
//   src/lib/ai/schema.ts before being returned — malformed output is a 502,
//   never silently defaulted.

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { z } from 'https://deno.land/x/zod@v3.23.8/mod.ts';

const analysisSchema = z.object({
  mood: z.string().min(1).max(40),
  emotion: z.string().min(1).max(40),
  colors: z.tuple([
    z.string().regex(/^#[0-9a-fA-F]{6}$/),
    z.string().regex(/^#[0-9a-fA-F]{6}$/),
    z.string().regex(/^#[0-9a-fA-F]{6}$/),
  ]),
  symbols: z.array(z.string().min(1).max(20)).min(1).max(5),
  summary: z.string().min(1).max(80),
});

const requestSchema = z.object({
  workTypeLabel: z.string().min(1),
  title: z.string().min(1),
  reviewText: z.string().min(1),
});

const SYSTEM_PROMPT = `당신은 감상문을 분석해 아래 JSON 스키마로만 답하는 분석기입니다.
- mood: 작품 전체의 분위기를 한 단어/짧은 구로
- emotion: 감상문에서 느껴지는 핵심 감정
- colors: 분위기를 표현하는 hex 색상 3개
- symbols: 시각적으로 표현할 수 있는 추상적 상징 1~5개 (실존 인물/로고/포스터 요소 금지)
- summary: 80자 이내 한 줄 요약
반드시 유효한 JSON만 출력하세요. 다른 텍스트를 덧붙이지 마세요.`;

serve(async (req) => {
  try {
    const body = requestSchema.parse(await req.json());
    const apiKey = Deno.env.get('OPENAI_API_KEY');
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'OPENAI_API_KEY not configured' }), {
        status: 500,
      });
    }

    const openaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: `작품 유형: ${body.workTypeLabel}\n작품명: ${body.title}\n감상문: ${body.reviewText}`,
          },
        ],
      }),
    });

    if (!openaiRes.ok) {
      return new Response(JSON.stringify({ error: 'upstream_error' }), { status: 502 });
    }

    const completion = await openaiRes.json();
    const raw = JSON.parse(completion.choices?.[0]?.message?.content ?? '{}');
    const parsed = analysisSchema.parse(raw); // throws (-> 502 below) on schema mismatch

    return new Response(JSON.stringify(parsed), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    // Never silently fall back to defaults — the client treats this as a
    // retryable failure (CLAUDE.md AI 생성 규칙).
    return new Response(JSON.stringify({ error: 'analysis_failed' }), { status: 502 });
  }
});
