import type { AgentResult } from "@/types";

type AuditTimelineProps = {
  result: AgentResult | null;
};

export function AuditTimeline({ result }: AuditTimelineProps) {
  if (!result) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-500">
        Audit timeline appears after the agent runs.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">Audit Timeline</h3>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
          {result.status}
        </span>
      </div>

      <div className="space-y-4">
        {result.audit.map((entry, index) => (
          <div key={`${entry.label}-${index}`} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={`mt-1 h-3 w-3 rounded-full ${
                  entry.status === "completed"
                    ? "bg-emerald-500"
                    : entry.status === "warning"
                      ? "bg-amber-500"
                      : entry.status === "workflow"
                        ? "bg-indigo-500"
                        : "bg-slate-400"
                }`}
              />
              {index < result.audit.length - 1 && <span className="mt-1 h-full w-px bg-slate-200" />}
            </div>
            <div className="flex-1 rounded-xl bg-slate-50 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-slate-800">{entry.label}</span>
                <span className="rounded-full bg-white px-2 py-1 text-[10px] uppercase tracking-wide text-slate-500">
                  {entry.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">{new Date(entry.time).toLocaleString()}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
