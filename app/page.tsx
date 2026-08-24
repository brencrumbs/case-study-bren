"use client";

import { useMemo, useState } from "react";
import { AuditTimeline } from "@/components/AuditTimeline";
import { EscalationCard } from "@/components/EscalationCard";
import { InboxList } from "@/components/InboxList";
import { FollowUpClosure } from "@/components/FollowUpClosure";
import { OperationsPlanner } from "@/components/OperationsPlanner";
import { ResolutionCard } from "@/components/ResolutionCard";
import { TicketDetail } from "@/components/TicketDetail";
import { TriageCard } from "@/components/TriageCard";
import { WorkflowOrchestrator } from "@/components/WorkflowOrchestrator";
import { getSeedMessages, resolveTicket } from "@/lib/agentEngine";
import type { AgentResult, HRMessage } from "@/types";

const initialMessages = getSeedMessages();

export default function Home() {
  const [messages] = useState<HRMessage[]>(initialMessages);
  const [results, setResults] = useState<Record<string, AgentResult>>({});
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [selectedId, setSelectedId] = useState<string | null>(initialMessages[0]?.id ?? null);
  const [filter, setFilter] = useState<"All" | "Auto-Resolved" | "Needs Review" | "Pending">("All");

  const selectedTicket = useMemo(
    () => messages.find((message) => message.id === selectedId) ?? null,
    [messages, selectedId],
  );

  const selectedResult = selectedId ? results[selectedId] ?? null : null;

  const handleRunAutopilot = (ticketId: string) => {
    const ticket = messages.find((message) => message.id === ticketId);
    if (!ticket) return;

    const resolved = resolveTicket(ticket);
    setSelectedId(ticketId);
    setResults((prev) => ({ ...prev, [ticketId]: resolved }));
    setDrafts((prev) => ({ ...prev, [ticketId]: resolved.responseDraft }));
  };

  const handleOverride = (forceRoute: "Auto-Resolve" | "Needs Review") => {
    if (!selectedId) return;

    const current = messages.find((message) => message.id === selectedId);
    if (!current) return;

    const base = results[selectedId] ?? resolveTicket(current);
    const overrideResult: AgentResult = {
      ...base,
      route: forceRoute,
      status: forceRoute === "Auto-Resolve" ? "Auto-Resolved" : "Needs Review",
      triage: {
        ...base.triage,
        route: forceRoute,
      },
      escalation:
        forceRoute === "Needs Review"
          ? {
              reason: "Human override applied: the case was routed to HR review for final confirmation.",
              suggestedDraft: drafts[selectedId] ?? base.responseDraft,
              needsReview: true,
            }
          : undefined,
      decisionSummary:
        forceRoute === "Auto-Resolve"
          ? "The case is approved for automated response generation using the current HR guidance and employee profile."
          : "The case was routed to human review for final approval before response delivery.",
      responseDraft: drafts[selectedId] ?? base.responseDraft,
    };

    setResults((prev) => ({ ...prev, [selectedId]: overrideResult }));
  };

  const handleReset = () => {
    setResults({});
    setDrafts({});
    setSelectedId(messages[0]?.id ?? null);
  };

  const handleDraftChange = (value: string) => {
    if (!selectedId) return;
    setDrafts((prev) => ({ ...prev, [selectedId]: value }));
    setResults((prev) => {
      const current = prev[selectedId];
      if (!current) return prev;
      return { ...prev, [selectedId]: { ...current, responseDraft: value } };
    });
  };

  const handleClosureStateChange = (state: string, label: string) => {
    if (!selectedId) return;
    setResults((prev) => {
      const current = prev[selectedId];
      if (!current) return prev;
      const status = state === "reopened" || state === "missing-info" ? "warning" : state === "scheduled" ? "workflow" : "completed";
      return {
        ...prev,
        [selectedId]: {
          ...current,
          audit: [...current.audit, { time: new Date().toISOString(), label, status }],
        },
      };
    });
  };

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-indigo-600">HR Shared Inbox</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">Operations workflow dashboard</h1>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="rounded-full border border-slate-200 bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-200"
              >
                Reset queue
              </button>
            </div>
          </div>
        </header>

        <div className="mb-6 grid gap-4 md:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Queue</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{messages.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Auto-resolved</p>
            <p className="mt-2 text-3xl font-bold text-emerald-600">
              {Object.values(results).filter((result) => result.route === "Auto-Resolve").length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Needs review</p>
            <p className="mt-2 text-3xl font-bold text-amber-600">
              {Object.values(results).filter((result) => result.route === "Needs Review").length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Workflow health</p>
            <p className="mt-2 text-2xl font-bold text-indigo-600">Stable</p>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.1fr_2fr]">
          <InboxList
            messages={messages}
            results={results}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onRun={handleRunAutopilot}
            filter={filter}
            onFilterChange={setFilter}
          />

          <div className="space-y-6">
            <TicketDetail ticket={selectedTicket} result={selectedResult} onOverride={handleOverride} />
            <WorkflowOrchestrator result={selectedResult} />
            <TriageCard result={selectedResult} />
            <div className="grid gap-6 xl:grid-cols-2">
              <ResolutionCard
                result={selectedResult}
                value={selectedId ? drafts[selectedId] ?? selectedResult?.responseDraft ?? "" : ""}
                onChange={handleDraftChange}
              />
              <EscalationCard
                result={selectedResult}
                value={selectedId ? drafts[selectedId] ?? selectedResult?.responseDraft ?? "" : ""}
                onChange={handleDraftChange}
              />
            </div>
            <AuditTimeline result={selectedResult} />
            <FollowUpClosure key={selectedId ?? "empty"} ticket={selectedTicket} result={selectedResult} onStateChange={handleClosureStateChange} />
          </div>
        </div>
        <div className="mt-6">
          <OperationsPlanner messages={messages} results={results} onRunTicket={handleRunAutopilot} />
        </div>
      </div>
    </main>
  );
}
