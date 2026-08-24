"use client";

import { useRouter } from "next/navigation";
import { DashboardShell } from "@/components/DashboardShell";
import { OperationsPlanner } from "@/components/OperationsPlanner";
import { getSeedMessages, resolveAllTickets } from "@/lib/agentEngine";

const messages = getSeedMessages();
const results = Object.fromEntries(resolveAllTickets().map((result) => [result.ticketId, result]));

export default function PlannerPage() {
  const router = useRouter();
  return (
    <DashboardShell eyebrow="Operations workspace" title="Operations planner" description="Sequence recurring HR work across the inbox with clear priorities and dependencies.">
      <OperationsPlanner messages={messages} results={results} onRunTicket={() => router.push("/")} />
    </DashboardShell>
  );
}