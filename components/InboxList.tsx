import type { AgentResult, HRMessage, Route } from "@/types";

type InboxListProps = {
  messages: HRMessage[];
  results: Record<string, AgentResult>;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onRun: (id: string) => void;
  filter: "All" | "Auto-Resolved" | "Needs Review" | "Pending";
  onFilterChange: (filter: "All" | "Auto-Resolved" | "Needs Review" | "Pending") => void;
};

function getStatusLabel(messageId: string, results: Record<string, AgentResult>): Route | "Pending" {
  const result = results[messageId];
  return result ? result.route : "Pending";
}

export function InboxList({
  messages,
  results,
  selectedId,
  onSelect,
  onRun,
  filter,
  onFilterChange,
}: InboxListProps) {
  const filters: Array<"All" | "Auto-Resolved" | "Needs Review" | "Pending"> = [
    "All",
    "Auto-Resolved",
    "Needs Review",
    "Pending",
  ];

  const visibleMessages = messages.filter((message) => {
    if (filter === "All") return true;
    const status = getStatusLabel(message.id, results);
    return status === filter;
  });

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Inbox</p>
          <h2 className="text-xl font-semibold text-slate-900">Operations queue</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {filters.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => onFilterChange(option)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                filter === option
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {visibleMessages.map((message) => {
          const status = getStatusLabel(message.id, results);
          const isSelected = selectedId === message.id;

          return (
            <div
              key={message.id}
              role="button"
              tabIndex={0}
              onClick={() => onSelect(message.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelect(message.id);
                }
              }}
              className={`w-full rounded-xl border p-3 text-left transition ${
                isSelected
                  ? "border-indigo-200 bg-indigo-50"
                  : "border-slate-200 bg-slate-50 hover:border-slate-300 hover:bg-slate-100"
              }`}
            >
              <div className="mb-2 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-slate-900 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
                    {message.channel}
                  </span>
                  <span className="text-xs text-slate-500">{message.id}</span>
                </div>
                <span
                  className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
                    status === "Auto-Resolve"
                      ? "bg-emerald-100 text-emerald-700"
                      : status === "Needs Review"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {status}
                </span>
              </div>

              <h3 className="mb-1 text-sm font-semibold text-slate-900">{message.subject}</h3>
              <p className="mb-3 line-clamp-2 text-xs text-slate-600">{message.body}</p>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-500">{new Date(message.timestamp).toLocaleString()}</span>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onRun(message.id);
                  }}
                  className="rounded-full bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-500"
                >
                  Run workflow
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
