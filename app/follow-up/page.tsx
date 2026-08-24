"use client";

import { useState } from "react";
import { AuditTimeline } from "@/components/AuditTimeline";
import { DashboardShell } from "@/components/DashboardShell";
import { FollowUpClosure } from "@/components/FollowUpClosure";
import { getSeedMessages, resolveTicket } from "@/lib/agentEngine";

const messages = getSeedMessages();

export default function FollowUpPage() {
  const [selectedId, setSelectedId] = useState(messages[0]?.id ?? "");
  const ticket = messages.find((message) => message.id === selectedId) ?? null;
  const [results, setResults] = useState(() => Object.fromEntries(messages.map((message) => [message.id, resolveTicket(message)])));
  const result = ticket ? results[selectedId] ?? null : null;

  const handleStateChange = (state: string, label: string) => {
    if (!ticket) return;
    const status = state === "reopened" || state === "missing-info" ? "warning" : state === "scheduled" ? "workflow" : "completed";
    setResults((current) => ({
      ...current,
      [ticket.id]: { ...current[ticket.id], audit: [...current[ticket.id].audit, { time: new Date().toISOString(), label, status }] },
    }));
  };

  return (
    <DashboardShell eyebrow="Operations workspace" title="Follow-up & closure" description="Manage resolution checks, missing information, confirmation, and inactivity rules.">
      <div className="mb-5 flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">{messages.slice(0, 6).map((message) => <button key={message.id} type="button" onClick={() => setSelectedId(message.id)} className={`rounded-lg px-3 py-2 text-xs font-semibold ${selectedId === message.id ? "bg-slate-900 text-white" : "bg-slate-50 text-slate-600 hover:bg-slate-100"}`}>{message.id} · {message.subject}</button>)}</div>
      <div className="space-y-5">
        <FollowUpClosure key={selectedId} ticket={ticket} result={result} onStateChange={handleStateChange} />
        <AuditTimeline result={result} />
      </div>
    </DashboardShell>
  );
}