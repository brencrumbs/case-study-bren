import type { AgentResult } from "@/types";

type EscalationCardProps = {
  result: AgentResult | null;
  value: string;
  onChange: (value: string) => void;
};

export function EscalationCard({ result, value, onChange }: EscalationCardProps) {
  if (!result || result.route !== "Needs Review") {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-500">
        Review requests will show the escalation rationale and response draft here.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">Review workflow</h3>
        <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
          Needs Review
        </span>
      </div>

      <div className="rounded-xl bg-amber-50 p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">Review reason</p>
        <p className="text-sm leading-6 text-slate-700">{result.escalation?.reason}</p>
      </div>

      <div className="mt-4 rounded-xl bg-slate-50 p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Response draft</p>
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="min-h-[120px] w-full rounded-xl border border-amber-200 bg-white p-3 text-sm text-slate-700 outline-none ring-0 transition focus:border-amber-300"
        />
      </div>
    </div>
  );
}
