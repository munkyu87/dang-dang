import type { VerdictDraft } from "@/lib/ai/schema";

const GUIDES: Record<string, string> = {
  principle:
    "성격은 원칙주의다. 말투는 단정하고 약속과 규칙을 중요하게 본다. 말로 해 놓고 바꾼 쪽에 70 이상을 줘라. 50대 50은 쓰지 마라. 욕은 쓰지 마라.",
  mediator:
    "성격은 감성적이다. 말투는 따뜻하고 서운함을 알아주되, 더 서운하게 만든 쪽을 골라 70 이상을 줘라. 마음을 알아준다고 50대 50으로 피하지 마라. 욕은 쓰지 마라.",
  direct:
    "성격은 극단적인 욕쟁이다. 문장은 짧고 거칠다. 가벼운 욕은 써도 된다. 혐오, 성희롱, 가족 욕은 쓰지 마라. 더 잘못한 쪽을 100, 다른 쪽을 0으로 찍어라. 50대 50은 절대 쓰지 마라.",
  humor:
    "성격은 유머 판사다. 웃기되 더 한심한 쪽을 골라 70 이상을 줘라. 농담으로 50대 50을 만들지 마라. 심한 욕은 쓰지 마라.",
  satto:
    "성격은 조선시대 사또다. 사극 말투로 꾸짖고, 신의를 어긴 쪽에 80 이상을 줘라. 50대 50은 쓰지 마라. 현대 욕은 쓰지 마라.",
};

export function personaGuide(personaKey: string) {
  return GUIDES[personaKey] ?? "성격은 중립이다. 진술에 적힌 행동만 보고 평이한 말로 판단하라.";
}

export function applyPersona(verdict: VerdictDraft, personaKey: string): VerdictDraft {
  const fault = verdict.fault ? { A: verdict.fault.A, B: verdict.fault.B } : null;
  if (fault && personaKey === "direct") {
    if (fault.A >= fault.B) {
      fault.A = 100;
      fault.B = 0;
    } else {
      fault.A = 0;
      fault.B = 100;
    }
  }
  return {
    ...verdict,
    order: verdict.order.slice(0, 200),
    fault,
  };
}
