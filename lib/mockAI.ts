import type { ActionCard, Employee, HRMessage, Policy, Risk } from "@/types";

const keywordMap: Record<string, string[]> = {
  leave: ["leave", "vacation", "pto", "time off", "annual leave", "out of office"],
  employment_verification: ["verification letter", "employment verification", "start date", "employment status", "job confirmation"],
  payroll: ["payroll", "paycheck", "pay schedule", "salary", "bonus", "pay period"],
  policy: ["policy", "faq", "handbook", "guidance", "remote work", "wellness"],
  onboarding: ["onboarding", "new hire", "equipment", "orientation", "start date"],
  benefits: ["benefits", "health plan", "insurance", "enrollment", "medical"],
  expense_policy: ["expense", "reimbursement", "travel", "meal", "receipt", "expense policy"],
};

export function inferCategory(subject: string, body: string): string {
  const haystack = `${subject} ${body}`.toLowerCase();

  for (const [category, keywords] of Object.entries(keywordMap)) {
    if (keywords.some((keyword) => haystack.includes(keyword))) {
      return category;
    }
  }

  return "general";
}

export function inferRisk(category: string, body: string): Risk {
  const haystack = body.toLowerCase();

  if (["payroll", "onboarding"].includes(category) || haystack.includes("urgent")) {
    return "medium";
  }

  return "low";
}

export function inferUrgency(category: string, body: string): "low" | "medium" | "high" {
  const haystack = body.toLowerCase();

  if (["payroll", "benefits"].includes(category) || haystack.includes("time-sensitive")) {
    return "high";
  }

  if (["onboarding", "expense_policy"].includes(category) || haystack.includes("needs approval")) {
    return "medium";
  }

  return "low";
}

export function computeConfidence(
  category: string,
  employee?: Employee,
  policy?: Policy,
  ticket?: HRMessage,
): number {
  let confidence = 0.92;

  if (category === "general") confidence -= 0.2;
  if (!employee) confidence -= 0.16;
  if ((category === "leave" || category === "policy") && !policy) confidence -= 0.12;
  if (ticket && ticket.body.length < 70) confidence -= 0.1;
  if (category === "payroll") confidence = 0.87;

  return Number(Math.max(0.58, Math.min(0.99, confidence)).toFixed(2));
}

export function findRelevantPolicy(category: string, policies: Policy[]): Policy | undefined {
  return policies.find((policy) => policy.category === category) ?? policies.find((policy) => policy.category === "policy");
}

export function buildDraftResponse(
  category: string,
  employee?: Employee,
  policy?: Policy,
): string {
  if (!employee) {
    return "Thanks for your message. I’m reviewing the request and need a little more context to complete the response accurately.";
  }

  if (category === "leave") {
    return `Hi ${employee.name}, your current leave balance is ${employee.leaveBalance} days. Your annual leave record is up to date, and the remaining balance reflects the latest approved time off entries.`;
  }

  if (category === "employment_verification") {
    return `Hi ${employee.name}, I can confirm your employment status and prepare the standard verification letter requested for this process. The document can usually be issued within two business days.`;
  }

  if (category === "onboarding") {
    return `Hi ${employee.name}, your onboarding checklist is in progress. I’ve confirmed the current status and can help coordinate the remaining setup items for your first week.`;
  }

  if (category === "payroll") {
    return `Hi ${employee.name}, I’ve reviewed the payroll timeline and can confirm the next scheduled payment window. I can also share the pay period schedule if you need the date breakdown.`;
  }

  if (category === "policy") {
    return `Hi ${employee.name}, the policy guidance is aligned with ${policy?.title ?? "the relevant employee handbook"}. I’ve included the most relevant summary and can share the full policy wording if needed.`;
  }

  if (category === "benefits") {
    return `Hi ${employee.name}, I’ve reviewed the benefits guidance and can confirm the current enrollment information and eligibility window for this cycle.`;
  }

  if (category === "expense_policy") {
    return `Hi ${employee.name}, I’ve reviewed the reimbursement policy and can confirm the eligible categories and submission timeline for your request.`;
  }

  return `Hi ${employee.name}, thanks for your question. I’ve reviewed the relevant record and can help with the next steps based on the current policy guidance.`;
}

export function buildActionCards(category: string): ActionCard[] {
  if (category === "employment_verification") {
    return [
      { title: "Generate verification letter", description: "Prepare the standard employment confirmation based on the latest employee record.", tag: "Workflow" },
      { title: "Send confirmation", description: "Share the issued letter with the employee and preserve the request log.", tag: "Notification" },
    ];
  }

  if (category === "leave") {
    return [
      { title: "Confirm leave balance", description: "Verify current balance and approved leave against the latest payroll snapshot.", tag: "Status" },
      { title: "Notify manager", description: "Share the approved leave summary with the reporting manager for scheduling visibility.", tag: "Approval" },
    ];
  }

  if (category === "onboarding") {
    return [
      { title: "Check setup checklist", description: "Review onboarding tasks, equipment requests, and start-day readiness items.", tag: "Checklist" },
      { title: "Share onboarding guide", description: "Send the new-hire guide and next-step checklist to the employee and manager.", tag: "Guide" },
    ];
  }

  if (category === "payroll") {
    return [
      { title: "Review pay schedule", description: "Confirm the upcoming pay period and schedule details against the payroll calendar.", tag: "Payroll" },
      { title: "Share payroll calendar", description: "Send the payment timeline and any relevant policy reference to the employee.", tag: "Calendar" },
    ];
  }

  return [
    { title: "Document response", description: "Save a copy of the approved guidance and employee response in the case record.", tag: "Record" },
    { title: "Follow-up if needed", description: "Log the question and route the case for a manual review if the employee requests more detail.", tag: "Support" },
  ];
}

export function buildEscalationSuggestion(category: string, employee?: Employee): string {
  const name = employee?.name ?? "the employee";

  if (category === "general") {
    return `Request additional detail from ${name} before finalizing the response so the answer reflects the exact policy or process being asked about.`;
  }

  return `The request is operationally valid, but it may require a quick HR review if the employee asks for a more detailed exception or a policy interpretation beyond the standard summary.`;
}
