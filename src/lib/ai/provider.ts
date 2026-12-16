import { personaGuide } from "@/lib/ai/persona";
import { CLASSIFY_SYSTEM, JUDGE_SYSTEM } from "@/lib/ai/prompt";
import {
  classifySchema,
  normalizeClassify,
  normalizeVerdict,
  verdictSchema,
  type AiResult,
  type AiUsage,
  type ClassifyResult,
  type VerdictDraft,
} from "@/lib/ai/schema";
import { mockClassify, mockJudge, type ClassifyInput, type JudgeInput } from "@/lib/ai/mock";
import { AppError } from "@/lib/errors";
import type { AiRuntime } from "@/server/ai-settings";

export type AiProvider = {
  classify(input: ClassifyInput): Promise<AiResult<ClassifyResult>>;
  judge(input: JudgeInput): Promise<AiResult<VerdictDraft>>;
};

const mockProvider: AiProvider = {
  async classify(input) {
    return mockClassify(input);
  },
  async judge(input) {
    return mockJudge(input);
  },
};

async function openAiJson(
  runtime: AiRuntime,
  system: string,
  payload: unknown,
  temperature: number,
): Promise<{ text: string; usage: AiUsage }> {
  const key = runtime.apiKey;
  if (!key) throw new AppError(503, "AI_UNAVAILABLE", "AI 설정이 없습니다.");
  const base = runtime.baseUrl.replace(/\/$/, "");
  const model = runtime.model;
  const response = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: JSON.stringify(payload) },
      ],
    }),
  });
  if (!response.ok) throw new AppError(503, "AI_UNAVAILABLE", "AI 응답을 받지 못했습니다.");
  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
    usage?: { prompt_tokens?: number; completion_tokens?: number };
  };
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new AppError(503, "AI_UNAVAILABLE", "AI 응답이 비어 있습니다.");
  const inputTokens = data.usage?.prompt_tokens ?? 0;
  const outputTokens = data.usage?.completion_tokens ?? 0;
  const costKrw = Math.max(1, Math.round((inputTokens / 1000) * 2 + (outputTokens / 1000) * 8));
  return { text, usage: { model, inputTokens, outputTokens, costKrw } };
}

function readModelJson(text: string) {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new AppError(503, "AI_UNAVAILABLE", "AI 응답을 읽지 못했습니다.");
  }
}

function openAiProvider(runtime: AiRuntime): AiProvider {
  return {
    async classify(input) {
      const persona = input.personaKey ?? "";
      const result = await openAiJson(
        runtime,
        `${CLASSIFY_SYSTEM}\n질문 문장만 이 성격으로 써라. BLOCK 여부는 바꾸지 마라.\n${personaGuide(persona)}`,
        input,
        0.4,
      );
      return { data: classifySchema.parse(normalizeClassify(readModelJson(result.text))), usage: result.usage };
    },
    async judge(input) {
      const result = await openAiJson(
        runtime,
        `${JUDGE_SYSTEM}\n${personaGuide(input.personaKey)}`,
        input,
        0.7,
      );
      return { data: verdictSchema.parse(normalizeVerdict(readModelJson(result.text))), usage: result.usage };
    },
  };
}

export function getProvider(runtime: AiRuntime): AiProvider {
  return runtime.provider === "openai" ? openAiProvider(runtime) : mockProvider;
}
