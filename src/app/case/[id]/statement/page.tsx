import { redirect } from "next/navigation";
import { CaseHeading } from "@/components/case-heading";
import { StatementForm } from "@/components/statement-form";
import { asView, loadOwnedCase } from "@/server/case-page";

export const dynamic = "force-dynamic";

export default async function StatementPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const page = await loadOwnedCase(id);
  if (page.kind === "closed") redirect(`/case/${id}`);
  const view = asView(page);
  if (!view) redirect("/");
  if (view.mode === "SOLO") redirect(`/case/${id}/solo`);
  if (view.mySubmitted) redirect(`/case/${id}`);
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <CaseHeading
        caseNumber={view.caseNumber}
        title={view.title}
        summary={view.summary}
        judgeName={view.judge.name}
        persona={view.judge.personaKey}
        roleLabel={view.role === "A" ? "A의 입장" : "B의 입장"}
      />
      <StatementForm caseId={view.id} solo={false} />
    </div>
  );
}
