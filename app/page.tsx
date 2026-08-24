"use client";

import { useEffect, useMemo, useState } from "react";
import { AuditTimeline } from "@/components/AuditTimeline";
import { DashboardShell } from "@/components/DashboardShell";
import { EscalationCard } from "@/components/EscalationCard";
import { InboxList } from "@/components/InboxList";
import { ResolutionCard } from "@/components/ResolutionCard";
import { TicketDetail } from "@/components/TicketDetail";
import { TriageCard } from "@/components/TriageCard";
import { WorkflowOrchestrator } from "@/components/WorkflowOrchestrator";
import { WorkflowProcessing } from "@/components/WorkflowProcessing";
import { getSeedMessages, resolveTicket } from "@/lib/agentEngine";
import type { AgentResult, HRMessage } from "@/types";

const initialMessages = getSeedMessages();

export default function Home() {
  const [messages] = useState<HRMessage[]>(initialMessages);
  const [results, setResults] = useState<Record<string, AgentResult>>({});
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [processingTicketId, setProcessingTicketId] = useState<string | null>(null);
  const [processingStage, setProcessingStage] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(initialMessages[0]?.id ?? null);
  const [filter, setFilter] = useState<"All" | "Auto-Resolved" | "Needs Review" | "Pending">("All");

  const selectedTicket = useMemo(
    () => messages.find((message) => message.id === selectedId) ?? null,
    [messages, selectedId],
  );

  const selectedResult = selectedId ? results[selectedId] ?? null : null;
  const processingTicket = processingTicketId ? messages.find((message) => message.id === processingTicketId) ?? null : null;
  const processingStages = processingTicket ? resolveTicket(processingTicket).workflowStages : [];

  useEffect(() => {
    if (!processingTicketId || processingStages.length === 0) return;
    const timer = window.setTimeout(() => {
      if (processingStage < processingStages.length - 1) {
        setProcessingStage((current) => current + 1);
      } else {
        const ticket = messages.find((message) => message.id === processingTicketId);
        if (ticket) {
          const resolved = resolveTicket(ticket);
          setResults((prev) => ({ ...prev, [ticket.id]: resolved }));
          setDrafts((prev) => ({ ...prev, [ticket.id]: resolved.responseDraft }));
        }
        setProcessingTicketId(null);
      }
    }, 650);
    return () => window.clearTimeout(timer);
  }, [messages, processingStage, processingStages.length, processingTicketId]);

  const handleRunAutopilot = (ticketId: string) => {
    const ticket = messages.find((message) => message.id === ticketId);
    if (!ticket) return;

    setSelectedId(ticketId);
    setProcessingTicketId(ticketId);
    setProcessingStage(0);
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
    setProcessingTicketId(null);
    setProcessingStage(0);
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

  return (
    <DashboardShell eyebrow="HR Shared Inbox" title="Inbox & triage" description="Review requests, run the workflow, and keep every decision visible.">
      <div className="mb-5 flex justify-end"><button type="button" onClick={handleReset} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">Reset queue</button></div>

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
            {processingTicket && <WorkflowProcessing stages={processingStages} activeIndex={processingStage} ticketSubject={processingTicket.subject} />}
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
          </div>
        </div>
    </DashboardShell>
  );
}
