export function OrnamentDivider({ symbol = "❖" }: { symbol?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 my-6 select-none" aria-hidden="true">
      <span className="h-px flex-1 max-w-24" style={{ backgroundColor: "var(--border-subtle)" }} />
      <span className="text-xs" style={{ color: "var(--accent-brass)" }}>
        {symbol}
      </span>
      <span className="h-px flex-1 max-w-24" style={{ backgroundColor: "var(--border-subtle)" }} />
    </div>
  );
}
