import type { AgentResult } from "@/types";

type WorkflowOrchestratorProps = {
  result: AgentResult | null;
};

export function WorkflowOrchestrator({ result }: WorkflowOrchestratorProps) {
  if (!result) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-500">
        Run the workflow to view the automation sequence.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Automation flow</p>
          <h3 className="text-lg font-semibold text-slate-900">Workflow orchestration</h3>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            result.route === "Auto-Resolve"
              ? "bg-emerald-100 text-emerald-700"
              : "bg-amber-100 text-amber-700"
          }`}
        >
          {result.route}
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {result.workflowStages.map((stage) => (
          <div
            key={stage.id}
            className={`rounded-xl border p-3 transition ${
              stage.status === "complete"
                ? "border-emerald-200 bg-emerald-50"
                : stage.status === "active"
                  ? "border-indigo-200 bg-indigo-50"
                  : "border-slate-200 bg-slate-50"
            }`}
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-800">{stage.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                  stage.status === "complete"
                    ? "bg-emerald-100 text-emerald-700"
                    : stage.status === "active"
                      ? "bg-indigo-100 text-indigo-700"
                      : "bg-slate-200 text-slate-600"
                }`}
              >
                {stage.status}
              </span>
            </div>
            <p className="text-sm leading-5 text-slate-600">{stage.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
