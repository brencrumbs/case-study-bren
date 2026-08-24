import type { AgentResult } from "@/types";

type TriageCardProps = {
  result: AgentResult | null;
};

export function TriageCard({ result }: TriageCardProps) {
  if (!result) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-500">
        Run the workflow to review the initial classification.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">Triage summary</h3>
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

      <div className="mb-4 flex flex-wrap gap-2">
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">{result.triage.category}</span>
        <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-medium text-indigo-700">{result.triage.urgency}</span>
        <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">{result.triage.risk}</span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl bg-slate-50 p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm text-slate-600">Confidence</span>
            <span className="text-sm font-semibold text-slate-900">{result.triage.confidence * 100}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className={`h-full rounded-full ${
                result.triage.confidence >= 0.8 ? "bg-emerald-500" : "bg-amber-500"
              }`}
              style={{ width: `${Math.max(8, result.triage.confidence * 100)}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 p-3">
          <span className="text-sm text-slate-600">Decision</span>
          <div className="mt-1 text-sm font-semibold text-slate-900">{result.decisionSummary}</div>
        </div>
      </div>

      <div className="mt-5 rounded-xl bg-indigo-50 p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-indigo-700">Decision rationale</p>
        <ul className="space-y-2 text-sm text-slate-700">
          {result.triage.explanation.map((reason) => (
            <li key={reason} className="flex gap-2">
              <span className="mt-1 h-2 w-2 rounded-full bg-indigo-500" />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
