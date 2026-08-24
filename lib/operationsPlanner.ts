import type { AgentResult, HRMessage, OperationsPlan, PlannerTask } from "@/types";
import { resolveTicket } from "@/lib/agentEngine";

const plannedCategories = new Set(["onboarding", "employment_verification"]);

export function createOperationsPlan(
  goal: string,
  messages: HRMessage[],
  results: Record<string, AgentResult>,
  replanned = false,
): OperationsPlan {
  const candidates = messages
    .map((message) => ({ message, result: results[message.id] ?? resolveTicket(message) }))
    .filter(({ result }) => plannedCategories.has(result.triage.category))
    .sort((a, b) => {
      const urgencyRank = { high: 0, medium: 1, low: 2 };
      const urgencyDelta = urgencyRank[a.result.triage.urgency] - urgencyRank[b.result.triage.urgency];
      return urgencyDelta || b.result.triage.confidence - a.result.triage.confidence;
    });

  const tasks: PlannerTask[] = candidates.map(({ message, result }, index) => ({
    id: `plan-${message.id}`,
    ticketId: message.id,
    title: result.triage.category === "onboarding" ? `Confirm onboarding readiness for ${message.id}` : `Prepare verification letter for ${message.id}`,
    reason: result.triage.category === "onboarding" ? "First-week readiness has a near-term service target." : "Verification requests are ready for standardized document generation.",
    priority: index === 0 ? "P1" : index < 3 ? "P2" : "P3",
    urgency: result.triage.urgency,
    confidence: result.triage.confidence,
    dependency: index === 0 ? undefined : `After ${candidates[index - 1].message.id} is confirmed`,
    status: "queued",
  }));

  return {
    goal,
    summary: `${tasks.length} matching requests sequenced by urgency, service target, and decision confidence.`,
    tasks,
    replanned,
    blocker: replanned ? "HR-2004 needs an equipment confirmation before the onboarding handoff can complete." : undefined,
  };
}