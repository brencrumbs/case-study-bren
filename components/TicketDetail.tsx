import type { AgentResult, HRMessage } from "@/types";

type TicketDetailProps = {
  ticket: HRMessage | null;
  result: AgentResult | null;
  onOverride: (forceRoute: "Auto-Resolve" | "Needs Review") => void;
};

export function TicketDetail({ ticket, result, onOverride }: TicketDetailProps) {
  if (!ticket) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-slate-500">
        Select a ticket to review the workflow.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Selected ticket</p>
          <h2 className="text-2xl font-semibold text-slate-900">{ticket.subject}</h2>
        </div>
        {result && (
          <span
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              result.route === "Auto-Resolve"
                ? "bg-emerald-100 text-emerald-700"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {result.route}
          </span>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl bg-slate-50 p-4">
          <div className="mb-2 text-xs font-medium uppercase tracking-[0.16em] text-slate-500">Message</div>
          <p className="text-sm text-slate-700">{ticket.body}</p>
        </div>
        <div className="rounded-xl bg-slate-50 p-4">
          <div className="mb-2 text-xs font-medium uppercase tracking-[0.16em] text-slate-500">Metadata</div>
          <ul className="space-y-2 text-sm text-slate-600">
            <li>Channel: {ticket.channel}</li>
            <li>Employee: {ticket.employeeId}</li>
            <li>Received: {new Date(ticket.timestamp).toLocaleString()}</li>
          </ul>
        </div>
      </div>

      {result && (
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onOverride("Auto-Resolve")}
            className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100"
          >
            Human override: approve automation
          </button>
          <button
            type="button"
            onClick={() => onOverride("Needs Review")}
            className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700 transition hover:bg-amber-100"
          >
            Human override: route to review
          </button>
        </div>
      )}
    </div>
  );
}
