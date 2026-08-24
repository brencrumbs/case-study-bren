import messages from "@/data/messages.json";
import employees from "@/data/employees.json";
import policies from "@/data/policies.json";
import type {
  ActionCard,
  AgentResult,
  AuditEntry,
  Employee,
  EscalationDetails,
  HRMessage,
  Policy,
  Route,
  TriageDecision,
  WorkflowStage,
} from "@/types";
import {
  buildActionCards,
  buildDraftResponse,
  buildEscalationSuggestion,
  computeConfidence,
  findRelevantPolicy,
  inferCategory,
  inferRisk,
  inferUrgency,
} from "@/lib/mockAI";

const employeeMap = new Map((employees as Employee[]).map((employee) => [employee.id, employee]));
const policyMap = new Map((policies as Policy[]).map((policy) => [policy.category, policy]));
const seededMessages = messages as HRMessage[];

export function getSeedMessages(): HRMessage[] {
  return seededMessages;
}

export function getEmployeeById(employeeId: string): Employee | undefined {
  return employeeMap.get(employeeId);
}

export function getPolicyByCategory(category: string): Policy | undefined {
  return policyMap.get(category) ?? findRelevantPolicy(category, policies as Policy[]);
}

export function resolveTicket(ticket: HRMessage): AgentResult {
  const employee = getEmployeeById(ticket.employeeId);
  const category = inferCategory(ticket.subject, ticket.body);
  const policy = getPolicyByCategory(category);
  const risk = inferRisk(category, ticket.body);
  const urgency = inferUrgency(category, ticket.body);
  const confidence = computeConfidence(category, employee, policy, ticket);

  const explainedReasons: string[] = [];
  if (confidence >= 0.85) {
    explainedReasons.push("The request fits a standard operational pattern with strong confidence in the classification.");
  }
  if (employee) {
    explainedReasons.push("Employee context is available, which improves routing accuracy and response quality.");
  }
  if (policy) {
    explainedReasons.push("Relevant policy guidance is available for the requested topic.");
  }
  if (confidence < 0.8) {
    explainedReasons.push("A small amount of additional context may still be useful before finalizing a response.");
  }

  const route: Route = !employee || (category !== "general" && confidence < 0.8) ? "Needs Review" : "Auto-Resolve";
  const status: AgentResult["status"] = route === "Auto-Resolve" ? "Auto-Resolved" : "Needs Review";
  const responseDraft = buildDraftResponse(category, employee, policy);
  const actionCards: ActionCard[] = buildActionCards(category);

  const workflowStages: WorkflowStage[] = [
    { id: "analyze", label: "Analyze Request", status: "complete", detail: `Classified as ${category} based on the request content.` },
    { id: "context", label: "Retrieve Employee Context", status: employee ? "complete" : "pending", detail: employee ? `Matched employee profile for ${employee.name}.` : "No employee record available for enrichment." },
    { id: "policy", label: "Check Policy", status: policy ? "complete" : "pending", detail: policy ? `Matched policy: ${policy.title}.` : "No relevant policy match found." },
    { id: "response", label: "Generate Response", status: "complete", detail: "Drafted a tailored employee-facing reply." },
    { id: "action", label: "Trigger Action", status: "complete", detail: "Prepared workflow actions for the relevant HR request." },
    { id: "finalize", label: "Finalize", status: route === "Auto-Resolve" ? "complete" : "active", detail: route === "Auto-Resolve" ? "Response ready to send." : "Waiting for a quick human confirmation." },
  ];

  let escalation: EscalationDetails | undefined;
  if (route === "Needs Review") {
    escalation = {
      reason: buildEscalationSuggestion(category, employee),
      suggestedDraft: `Hi ${employee?.name ?? "Employee"}, I’ve flagged the request for a quick HR review so I can confirm the exact policy guidance before finalizing the response.`,
      needsReview: true,
    };
  }

  const triage: TriageDecision = {
    category,
    urgency,
    risk,
    confidence,
    route,
    explanation: explainedReasons.length > 0 ? explainedReasons : ["The request is clear and fits a standard operational HR workflow."],
  };

  const decisionSummary =
    route === "Auto-Resolve"
      ? "The request is operationally standard and supported by employee and policy context, so the system can respond automatically."
      : "The request is valid but needs a quick human verification step before finalizing a response.";

  const audit: AuditEntry[] = [
    { time: ticket.timestamp, label: "Ticket received", status: "completed" },
    { time: new Date(Date.now() - 1000 * 60 * 5).toISOString(), label: "Request analyzed", status: "completed" },
    { time: new Date(Date.now() - 1000 * 60 * 4).toISOString(), label: "Employee context retrieved", status: "completed" },
    { time: new Date(Date.now() - 1000 * 60 * 3).toISOString(), label: "Policy checked", status: "completed" },
    { time: new Date(Date.now() - 1000 * 60 * 2).toISOString(), label: route === "Auto-Resolve" ? "Response generated" : "Review required", status: route === "Auto-Resolve" ? "workflow" : "warning" },
    { time: new Date(Date.now() - 1000 * 60).toISOString(), label: route === "Auto-Resolve" ? "Action triggered" : "Decision queued", status: route === "Auto-Resolve" ? "workflow" : "decision" },
  ];

  return {
    ticketId: ticket.id,
    triage,
    employee,
    policy,
    responseDraft,
    workflowStages,
    actionCards,
    escalation,
    audit,
    status,
    route,
    decisionSummary,
  };
}

export function resolveAllTickets(): AgentResult[] {
  return getSeedMessages().map((ticket) => resolveTicket(ticket));
}
