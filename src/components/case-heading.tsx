import { JudgeArt } from "@/components/judge-art";

export function CaseHeading({
  caseNumber,
  title,
  summary,
  judgeName,
  persona,
  roleLabel,
}: {
  caseNumber: string;
  title: string;
  summary: string | null;
  judgeName: string;
  persona: string;
  roleLabel: string;
}) {
  return (
    <header className="mb-4">
      <div className="flex items-center gap-4">
        <JudgeArt persona={persona} className="h-24 w-24 shrink-0" />
        <div>
          <p className="text-sm font-black">
            {caseNumber} · {roleLabel}
          </p>
          <p className="mt-1 text-lg font-black">{judgeName}</p>
        </div>
      </div>
      <h1 className="mt-4 text-4xl font-black">{title}</h1>
      {summary ? <p className="mt-2 leading-relaxed font-bold">{summary}</p> : null}
    </header>
  );
}
