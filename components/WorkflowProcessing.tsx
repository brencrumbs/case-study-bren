import type { WorkflowStage } from "@/types";

type WorkflowProcessingProps = {
  stages: WorkflowStage[];
  activeIndex: number;
  ticketSubject: string;
};

export function WorkflowProcessing({ stages, activeIndex, ticketSubject }: WorkflowProcessingProps) {
  return (
    <div className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-start justify-between gap-3"><div><p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-indigo-600">Live execution</p><h2 className="mt-1 text-lg font-semibold text-slate-900">Working on “{ticketSubject}”</h2><p className="mt-1 text-sm text-slate-500">The workflow is moving through each decision and action stage.</p></div><span className="flex items-center gap-2 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700"><span className="h-2 w-2 animate-pulse rounded-full bg-indigo-500" />In progress</span></div>
      <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-500 transition-all duration-500" style={{ width: `${Math.min(96, ((activeIndex + 1) / stages.length) * 100)}%` }} /></div>
      <div className="space-y-2">{stages.map((stage, index) => <div key={stage.id} className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${index === activeIndex ? "border-indigo-200 bg-indigo-50" : index < activeIndex ? "border-emerald-100 bg-emerald-50" : "border-slate-100 bg-slate-50"}`}><span className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${index === activeIndex ? "bg-indigo-600 text-white" : index < activeIndex ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-500"}`}>{index < activeIndex ? "✓" : String(index + 1).padStart(2, "0")}</span><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-slate-800">{stage.label}</p><p className="truncate text-xs text-slate-500">{index === activeIndex ? "Processing now..." : index < activeIndex ? stage.detail : "Queued"}</p></div><span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{index === activeIndex ? "Active" : index < activeIndex ? "Done" : "Queued"}</span></div>)}</div>
    </div>
  );
}