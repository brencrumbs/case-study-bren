"use client";

import { useState } from "react";
import { createOperationsPlan } from "@/lib/operationsPlanner";
import type { AgentResult, HRMessage, OperationsPlan, PlannerTask } from "@/types";

type OperationsPlannerProps = {
  messages: HRMessage[];
  results: Record<string, AgentResult>;
  onRunTicket: (ticketId: string) => void;
};

const defaultGoal = "Clear all onboarding and verification requests due this week";

export function OperationsPlanner({ messages, results, onRunTicket }: OperationsPlannerProps) {
  const [goal, setGoal] = useState(defaultGoal);
  const [plan, setPlan] = useState<OperationsPlan | null>(null);
  const [tasks, setTasks] = useState<PlannerTask[]>([]);

  const createPlan = (replanned = false) => {
    const nextPlan = createOperationsPlan(goal, messages, results, replanned);
    setPlan(nextPlan);
    setTasks(nextPlan.tasks);
  };

  const advancePlan = () => {
    const nextIndex = tasks.findIndex((task) => task.status === "queued");
    if (nextIndex < 0) return;
    setTasks(tasks.map((task, index) => index === nextIndex ? { ...task, status: "in-progress" } : task));
  };

  const completeTask = (taskId: string) => {
    setTasks((current) => current.map((task) => task.id === taskId ? { ...task, status: "complete" } : task));
  };

  const simulateBlocker = () => {
    if (!plan) return;
    const replanned = createOperationsPlan(goal, messages, results, true);
    setPlan(replanned);
    setTasks(replanned.tasks.map((task) => task.ticketId === "HR-2004" ? { ...task, status: "blocked" } : task));
  };

  const completedCount = tasks.filter((task) => task.status === "complete").length;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-indigo-600">Cross-ticket orchestration</p>
          <h2 className="mt-1 text-xl font-semibold text-slate-900">Autonomous HR Operations Planner</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">Turn an operational goal into an ordered work queue with dependencies, service targets, and a controlled replan path.</p>
        </div>
        <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-[11px] font-semibold text-indigo-700">Planner Agent</span>
      </div>

      <div className="flex flex-col gap-3 md:flex-row">
        <input value={goal} onChange={(event) => setGoal(event.target.value)} className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-300" aria-label="Operational goal" />
        <button type="button" onClick={() => createPlan()} className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500">Create execution plan</button>
      </div>

      {plan ? (
        <div className="mt-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-indigo-50 p-3"><div><span className="text-sm font-semibold text-indigo-900">Plan ready</span><span className="ml-2 text-sm text-slate-600">{plan.summary}</span></div><span className="text-xs font-semibold text-indigo-700">{completedCount}/{tasks.length} complete</span></div>
          {plan.replanned && <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"><strong>Plan updated:</strong> {plan.blocker}</div>}
          <div className="space-y-3">
            {tasks.map((task) => (
              <div key={task.id} className={`rounded-xl border p-3 ${task.status === "blocked" ? "border-amber-200 bg-amber-50" : task.status === "complete" ? "border-emerald-200 bg-emerald-50" : task.status === "in-progress" ? "border-indigo-200 bg-indigo-50" : "border-slate-200 bg-slate-50"}`}>
                <div className="flex flex-wrap items-start justify-between gap-2"><div><div className="flex items-center gap-2"><span className="rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-white">{task.priority}</span><span className="text-sm font-semibold text-slate-900">{task.title}</span></div><p className="mt-1 text-xs text-slate-600">{task.reason}{task.dependency ? ` Dependency: ${task.dependency}.` : ""}</p></div><span className="rounded-full bg-white px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-600">{task.status}</span></div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500"><span>{task.ticketId} · {task.urgency} urgency · {Math.round(task.confidence * 100)}% confidence</span><div className="flex gap-2">{task.status === "in-progress" && <button type="button" onClick={() => completeTask(task.id)} className="rounded-lg bg-emerald-600 px-2.5 py-1.5 font-semibold text-white">Complete step</button>}{task.status !== "complete" && <button type="button" onClick={() => onRunTicket(task.ticketId)} className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700">Open ticket</button>}</div></div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={advancePlan} className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white">Advance next step</button><button type="button" onClick={simulateBlocker} className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-800">Simulate blocker and replan</button></div>
        </div>
      ) : <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">Run the ticket workflows first, then create a plan to sequence matching requests across the inbox.</div>}
    </section>
  );
}