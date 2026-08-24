import Link from "next/link";
import type { ReactNode } from "react";

type DashboardShellProps = {
  children: ReactNode;
  eyebrow: string;
  title: string;
  description: string;
};

const navigation = [
  { href: "/", label: "Inbox & Triage", detail: "Ticket execution" },
  { href: "/planner", label: "Operations Planner", detail: "Cross-ticket work" },
  { href: "/follow-up", label: "Follow-up & Closure", detail: "Resolution lifecycle" },
  { href: "/activity", label: "Activity", detail: "Audit timeline" },
];

export function DashboardShell({ children, eyebrow, title, description }: DashboardShellProps) {
  return (
    <main className="min-h-screen bg-[#f6f7f9] text-slate-900">
      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-4 p-4 lg:p-5">
        <aside className="hidden w-[246px] shrink-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:flex">
          <div className="border-b border-slate-100 px-2 pb-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-sm font-bold text-white">HR</span>
              <div><p className="text-sm font-bold text-slate-900">Shared Inbox</p><p className="text-[11px] text-slate-500">Operations workspace</p></div>
            </div>
          </div>
          <nav className="mt-5 space-y-1" aria-label="Primary navigation">
            <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">Workspace</p>
            {navigation.map((item) => (
              <Link key={item.href} href={item.href} className="group block rounded-xl px-3 py-2.5 transition hover:bg-slate-50">
                <span className="block text-sm font-semibold text-slate-700 group-hover:text-slate-900">{item.label}</span>
                <span className="mt-0.5 block text-[11px] text-slate-400">{item.detail}</span>
              </Link>
            ))}
          </nav>
          <div className="mt-auto rounded-xl bg-slate-50 p-3"><p className="text-xs font-semibold text-slate-700">Workspace status</p><div className="mt-2 flex items-center gap-2 text-xs text-slate-500"><span className="h-2 w-2 rounded-full bg-emerald-500" /> All local systems ready</div></div>
        </aside>
        <div className="min-w-0 flex-1">
          <header className="mb-5 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between lg:px-7">
            <div><p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">{eyebrow}</p><h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">{title}</h1><p className="mt-1 text-sm text-slate-500">{description}</p></div>
            <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-emerald-500" /><span className="text-xs font-medium text-slate-600">Operational</span></div>
          </header>
          <div className="lg:hidden mb-5 flex gap-2 overflow-x-auto rounded-xl border border-slate-200 bg-white p-2 shadow-sm">{navigation.map((item) => <Link key={item.href} href={item.href} className="shrink-0 rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">{item.label}</Link>)}</div>
          {children}
        </div>
      </div>
    </main>
  );
}