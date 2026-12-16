import { JudgeArt, type JudgeExpression } from "@/components/judge-art";
import { JUDGES } from "@/lib/judges";

export default function JudgesPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8">
      <h1 className="text-4xl font-black">오늘의 판사</h1>
      <p className="mt-2 text-lg font-bold">성격마다 보는 점과 말투가 달라요. 같은 사건이어도 비율이 조금 다를 수 있어요.</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {JUDGES.map((judge) => (
          <article key={judge.id} className="press flex gap-4 bg-white p-4">
            <JudgeArt persona={judge.personaKey} className="h-28 w-28 shrink-0" />
            <div>
              <h2 className="text-xl font-black">{judge.name}</h2>
              <p className="font-bold">{judge.summary}</p>
              <p className="mt-2">“{judge.line}”</p>
              <div className="mt-3 flex gap-2">
                {(["think", "question", "verdict"] as JudgeExpression[]).map((expression) => (
                  <JudgeArt key={expression} persona={judge.personaKey} expression={expression} className="h-12 w-12" />
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
