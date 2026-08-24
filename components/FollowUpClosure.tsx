"use client";

import { useState } from "react";
import type { AgentResult, HRMessage } from "@/types";

type ClosureState = "scheduled" | "missing-info" | "confirmed" | "closed" | "reopened";
type FollowUpClosureProps = {
  ticket: HRMessage | null;
  result: AgentResult | null;
  onStateChange: (state: ClosureState, label: string) => void;
};

const stateCopy: Record<ClosureState, { label: string; detail: string }> = {
  scheduled: { label: "Follow-up scheduled", detail: "A resolution check is scheduled for the next business day." },
  "missing-info": { label: "Missing information requested", detail: "A structured prompt asks for the fields needed to complete the request." },
  confirmed: { label: "Resolution confirmed", detail: "The employee confirmed the response resolved the request." },
  closed: { label: "Automatically closed", detail: "The request was closed after confirmation and the closure threshold was met." },
  reopened: { label: "Reopened for review", detail: "The follow-up timed out without confirmation, so the request returned to the review queue." },
};

export function FollowUpClosure({ ticket, result, onStateChange }: FollowUpClosureProps) {
  const [state, setState] = useState<ClosureState>("scheduled");

  if (!ticket || !result) return <section className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-500">Run a ticket workflow to activate follow-up and closure automation.</section>;

  const stepNumber = state === "scheduled" ? 1 : state === "missing-info" ? 2 : state === "confirmed" ? 3 : 4;
  const transition = (nextState: ClosureState) => {
    setState(nextState);
    onStateChange(nextState, stateCopy[nextState].label);
  };
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between"><div><p className="text-[11px] uppercase tracking-[0.18em] text-emerald-600">Post-resolution lifecycle</p><h2 className="mt-1 text-xl font-semibold text-slate-900">Follow-up &amp; Closure Agent</h2><p className="mt-1 text-sm text-slate-600">Keep the case moving after a response is drafted, with deterministic follow-up, confirmation, and reopen rules.</p></div><span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${state === "reopened" || state === "missing-info" ? "bg-amber-100 text-amber-700" : state === "closed" ? "bg-slate-200 text-slate-700" : "bg-emerald-100 text-emerald-700"}`}>{stateCopy[state].label}</span></div>
      <div className="grid gap-3 md:grid-cols-4">{["Follow-up scheduled", "Check required fields", "Confirm resolution", "Close or reopen"].map((step, index) => <div key={step} className={`rounded-xl p-3 text-sm font-medium ${index < stepNumber ? "bg-emerald-50 text-emerald-800" : "bg-slate-50 text-slate-500"}`}><span className="mr-2 text-xs font-bold">0{index + 1}</span>{step}</div>)}</div>
      <div className="mt-4 rounded-xl bg-slate-50 p-4"><p className="text-sm font-semibold text-slate-900">{stateCopy[state].label}</p><p className="mt-1 text-sm text-slate-600">{stateCopy[state].detail}</p>{state === "missing-info" && <div className="mt-3 rounded-lg border border-amber-200 bg-white p-3 text-sm text-slate-700">Please provide the requested date, document type, and preferred delivery method so HR can complete this request.</div>}</div>
      <div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={() => transition("missing-info")} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700">Request missing information</button><button type="button" onClick={() => transition("confirmed")} className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white">Confirm resolution</button><button type="button" onClick={() => transition("closed")} className="rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700">Apply inactivity close</button><button type="button" onClick={() => transition("reopened")} className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">Simulate timeout and reopen</button></div>
    </section>
  );
}