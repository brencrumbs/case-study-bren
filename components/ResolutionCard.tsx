import type { AgentResult } from "@/types";

type ResolutionCardProps = {
  result: AgentResult | null;
  value: string;
  onChange: (value: string) => void;
};

export function ResolutionCard({ result, value, onChange }: ResolutionCardProps) {
  if (!result || result.route !== "Auto-Resolve") {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-500">
        Auto-resolved requests will show the employee context, policy reference, and response editor here.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">Resolution workflow</h3>
        <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
          Auto-Resolve
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl bg-slate-50 p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Employee context</p>
          <ul className="space-y-1 text-sm text-slate-700">
            <li><strong>Name:</strong> {result.employee?.name}</li>
            <li><strong>Role:</strong> {result.employee?.role}</li>
            <li><strong>Manager:</strong> {result.employee?.manager}</li>
            <li><strong>Location:</strong> {result.employee?.location}</li>
            <li><strong>Leave balance:</strong> {result.employee?.leaveBalance} days</li>
          </ul>
        </div>

        <div className="rounded-xl bg-slate-50 p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Policy reference</p>
          <div className="text-sm text-slate-700">
            <div className="font-semibold text-slate-900">{result.policy?.title}</div>
            <p className="mt-1">{result.policy?.summary}</p>
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-xl bg-emerald-50 p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">Response composer</p>
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="min-h-[120px] w-full rounded-xl border border-emerald-200 bg-white p-3 text-sm text-slate-700 outline-none ring-0 transition focus:border-emerald-300"
        />
      </div>

      <div className="mt-4 space-y-3">
        {result.actionCards.map((card) => (
          <div key={card.title} className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-emerald-900">{card.title}</span>
              <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                {card.tag}
              </span>
            </div>
            <p className="text-sm text-slate-700">{card.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
