import { z } from "zod";

export const classifySchema = z.object({
  decision: z.enum(["PROCEED", "QUESTION", "BLOCK"]),
  questions: z
    .array(
      z.object({
        party: z.enum(["A", "B"]),
        text: z.string().min(1).max(200),
      }),
    )
    .max(2),
  reasonCode: z.string().max(40).nullable(),
});

export const verdictSchema = z
  .object({
    mode: z.enum(["DUAL", "SOLO"]),
    statementSources: z.object({
      A: z.enum(["DIRECT", "REPORTED", "NONE"]),
      B: z.enum(["DIRECT", "REPORTED", "NONE"]),
    }),
    verdictType: z.enum(["FAULT_RATIO", "NO_FAULT", "INCONCLUSIVE", "BLOCKED"]),
    title: z.string().min(1).max(80),
    issues: z.array(z.string().min(1).max(80)).max(5),
    claims: z.object({
      A: z.string().max(300),
      B: z.string().max(300),
    }),
    agreedFacts: z.array(z.string().max(200)).max(6),
    disputedFacts: z.array(z.string().max(200)).max(6),
    fault: z
      .object({
        A: z.number().int().min(0).max(100),
        B: z.number().int().min(0).max(100),
      })
      .nullable(),
    reason: z.string().min(1).max(800),
    limitations: z.string().min(1).max(400),
    order: z.string().min(1).max(200),
    blockedReason: z.string().max(80).nullable(),
  })
  .superRefine((value, ctx) => {
    if (value.verdictType === "FAULT_RATIO") {
      if (!value.fault || value.fault.A + value.fault.B !== 100) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "비율 합계는 100이어야 합니다.", path: ["fault"] });
      }
    } else if (value.fault !== null) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "이 판결에는 비율이 없습니다.", path: ["fault"] });
    }
  });

function clip(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function asRecord(value: unknown) {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

export function normalizeClassify(raw: unknown) {
  const row = asRecord(raw);
  const decision = String(row.decision ?? "PROCEED").toUpperCase();
  const questions = Array.isArray(row.questions) ? row.questions : [];
  return {
    decision: decision === "QUESTION" || decision === "BLOCK" ? decision : "PROCEED",
    questions: questions.slice(0, 2).map((item) => {
      const question = asRecord(item);
      return {
        party: String(question.party ?? "A").toUpperCase() === "B" ? "B" : "A",
        text: clip(question.text, 200) || "한 가지만 더 알려 주세요.",
      };
    }),
    reasonCode: row.reasonCode == null || row.reasonCode === "" ? null : clip(row.reasonCode, 40),
  };
}

export function normalizeVerdict(raw: unknown) {
  const row = asRecord(raw);
  const sources = asRecord(row.statementSources);
  const source = (value: unknown) => (value === "DIRECT" || value === "REPORTED" || value === "NONE" ? value : "NONE");
  const verdictType = ["FAULT_RATIO", "NO_FAULT", "INCONCLUSIVE", "BLOCKED"].includes(String(row.verdictType))
    ? (row.verdictType as "FAULT_RATIO" | "NO_FAULT" | "INCONCLUSIVE" | "BLOCKED")
    : "INCONCLUSIVE";
  const faultRaw = asRecord(row.fault);
  let fault: { A: number; B: number } | null = null;
  if (verdictType === "FAULT_RATIO") {
    const a = Number.isFinite(Number(faultRaw.A)) ? Math.max(0, Math.min(100, Math.round(Number(faultRaw.A)))) : 50;
    fault = { A: a, B: 100 - a };
  }
  const claims = asRecord(row.claims);
  const list = (value: unknown, max: number, itemMax: number) =>
    (Array.isArray(value) ? value : []).map((item) => clip(item, itemMax)).filter(Boolean).slice(0, max);
  return {
    mode: row.mode === "DUAL" ? "DUAL" : "SOLO",
    statementSources: { A: source(sources.A), B: source(sources.B) },
    verdictType,
    title: clip(row.title, 80) || "일상 분쟁",
    issues: list(row.issues, 5, 80),
    claims: { A: clip(claims.A, 300), B: clip(claims.B, 300) },
    agreedFacts: list(row.agreedFacts, 6, 200),
    disputedFacts: list(row.disputedFacts, 6, 200),
    fault,
    reason: clip(row.reason, 800) || "양쪽 말을 바탕으로 판단했습니다.",
    limitations: clip(row.limitations, 400) || "직접 확인된 사실만 반영했습니다.",
    order: clip(row.order, 200) || "서로 할 말을 짧게 정리해 보세요.",
    blockedReason: row.blockedReason == null || row.blockedReason === "" ? null : clip(row.blockedReason, 80),
  };
}

export type ClassifyResult = z.infer<typeof classifySchema>;
export type VerdictDraft = z.infer<typeof verdictSchema>;

export type AiUsage = {
  model: string;
  inputTokens: number;
  outputTokens: number;
  costKrw: number;
};

export type AiResult<T> = { data: T; usage: AiUsage };
