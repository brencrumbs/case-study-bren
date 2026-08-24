export type Risk = "low" | "medium";
export type Route = "Auto-Resolve" | "Needs Review";
export type Urgency = "low" | "medium" | "high";
export type MessageChannel = "Email" | "Slack";

export interface HRMessage {
  id: string;
  channel: MessageChannel;
  employeeId: string;
  subject: string;
  body: string;
  timestamp: string;
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  manager: string;
  location: string;
  leaveBalance: number;
  contractType: string;
  startDate?: string;
}

export interface Policy {
  id: string;
  category: string;
  title: string;
  summary: string;
  text: string;
}

export interface TriageDecision {
  category: string;
  urgency: Urgency;
  risk: Risk;
  confidence: number;
  route: Route;
  explanation: string[];
}

export interface WorkflowStage {
  id: "analyze" | "context" | "policy" | "response" | "action" | "finalize";
  label: string;
  status: "complete" | "active" | "pending";
  detail: string;
}

export interface ActionCard {
  title: string;
  description: string;
  tag: string;
}

export interface EscalationDetails {
  reason: string;
  suggestedDraft: string;
  needsReview: boolean;
}

export interface AuditEntry {
  time: string;
  label: string;
  status: "completed" | "warning" | "decision" | "workflow";
}

export interface AgentResult {
  ticketId: string;
  triage: TriageDecision;
  employee?: Employee;
  policy?: Policy;
  responseDraft: string;
  workflowStages: WorkflowStage[];
  actionCards: ActionCard[];
  escalation?: EscalationDetails;
  audit: AuditEntry[];
  status: "Auto-Resolved" | "Needs Review";
  route: Route;
  decisionSummary: string;
}

export type PlannerTaskStatus = "queued" | "in-progress" | "complete" | "blocked";

export interface PlannerTask {
  id: string;
  ticketId: string;
  title: string;
  reason: string;
  priority: "P1" | "P2" | "P3";
  urgency: Urgency;
  confidence: number;
  dependency?: string;
  status: PlannerTaskStatus;
}

export interface OperationsPlan {
  goal: string;
  summary: string;
  tasks: PlannerTask[];
  replanned: boolean;
  blocker?: string;
}
