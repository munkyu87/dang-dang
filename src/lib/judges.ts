export type JudgeProfile = {
  id: string;
  name: string;
  personaKey: string;
  summary: string;
  line: string;
};

export const JUDGES: JudgeProfile[] = [
  {
    id: "judge_principle",
    name: "원칙주의 판사",
    personaKey: "principle",
    summary: "약속과 규칙을 무겁게 봄",
    line: "말해 놓고 바꾼 쪽이 더 잘못입니다.",
  },
  {
    id: "judge_mediator",
    name: "따뜻한 중재 판사",
    personaKey: "mediator",
    summary: "마음과 사정을 가까이 봄",
    line: "둘 다 서운했겠네요. 마음을 먼저 볼게요.",
  },
  {
    id: "judge_direct",
    name: "팩폭 판사",
    personaKey: "direct",
    summary: "직설, 한쪽을 100으로 몰 수 있음",
    line: "애매하게 반반? 그건 없습니다.",
  },
  {
    id: "judge_humor",
    name: "유머 판사",
    personaKey: "humor",
    summary: "웃기되 팩트는 남김",
    line: "웃기긴 한데, 약속은 좀 아쉽네요.",
  },
  {
    id: "judge_satto",
    name: "조선시대 사또",
    personaKey: "satto",
    summary: "사극 말투, 신의를 무겁게 봄",
    line: "네 이놈, 한 번 한 말은 지켜야지!",
  },
];

export function judgeById(id: string) {
  return JUDGES.find((judge) => judge.id === id) ?? null;
}
