export function SectionHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <div className="text-base font-semibold tracking-tight text-slate-900">{title}</div>
        {subtitle && <div className="mt-1 text-xs text-slate-500">{subtitle}</div>}
      </div>
      {action && (
        <button className="text-xs font-semibold text-orange-600 transition hover:text-orange-700">
          {action}
        </button>
      )}
    </div>
  );
}