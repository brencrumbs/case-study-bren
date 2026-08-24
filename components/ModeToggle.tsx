type ModeToggleProps = {
  mockAI: boolean;
  onToggle: () => void;
};

export function ModeToggle({ mockAI, onToggle }: ModeToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex items-center gap-3 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-medium shadow-sm transition hover:border-slate-300"
    >
      <span
        className={`inline-flex h-6 w-11 items-center rounded-full p-1 transition ${
          mockAI ? "bg-emerald-500" : "bg-slate-300"
        }`}
      >
        <span
          className={`h-4 w-4 rounded-full bg-white transition ${
            mockAI ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </span>
      <span>{mockAI ? "Mock AI Mode" : "Live AI Mode"}</span>
    </button>
  );
}
