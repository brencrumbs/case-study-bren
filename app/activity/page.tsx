import { DashboardShell } from "@/components/DashboardShell";
import { resolveAllTickets } from "@/lib/agentEngine";

export default function ActivityPage() {
  const results = resolveAllTickets();
  const entries = results.flatMap((result) => result.audit.map((entry, index) => ({ ...entry, ticketId: result.ticketId, key: `${result.ticketId}-${index}` }))).slice(-24).reverse();

  return (
    <DashboardShell eyebrow="Operations workspace" title="Activity" description="A clear record of decisions, actions, follow-ups, and closure events across the inbox.">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between"><div><p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">System record</p><h2 className="mt-1 text-lg font-semibold text-slate-900">Recent workflow activity</h2></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">{entries.length} events</span></div>
        <div className="space-y-2">{entries.map((entry) => <div key={entry.key} className="flex flex-col gap-2 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-3"><span className={`h-2 w-2 rounded-full ${entry.status === "warning" ? "bg-amber-500" : entry.status === "workflow" ? "bg-indigo-500" : "bg-emerald-500"}`} /><div><p className="text-sm font-semibold text-slate-800">{entry.label}</p><p className="text-xs text-slate-500">{entry.ticketId}</p></div></div><time className="text-xs text-slate-400">{new Date(entry.time).toLocaleString()}</time></div>)}</div>
      </section>
    </DashboardShell>
  );
}