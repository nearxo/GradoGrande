export function SalesChart() {
  return (
    <div className="mt-7">
      <div className="flex h-64 gap-3">
        <div className="flex flex-col justify-between pb-6 text-right text-xs text-slate-400">
          <span>$120k</span>
          <span>$0</span>
        </div>
        <div className="relative flex-1">
          <div className="absolute inset-0 flex flex-col justify-between pb-6">
            {[0, 1, 2, 3, 4].map((line) => (
              <div key={line} className="border-t border-dashed border-slate-200" />
            ))}
          </div>
          <svg className="absolute inset-x-0 top-0 h-[calc(100%-1.5rem)] w-full overflow-visible text-orange-500" viewBox="0 0 700 210" preserveAspectRatio="none">
            <defs>
              <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="currentColor" stopOpacity=".22" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M0 165 C38 155 52 120 88 128 S142 146 176 114 S233 100 263 112 S317 92 350 99 S405 63 438 76 S491 92 525 48 S579 65 612 34 S666 45 700 19 L700 210 L0 210 Z" fill="url(#salesFill)" />
            <path d="M0 165 C38 155 52 120 88 128 S142 146 176 114 S233 100 263 112 S317 92 350 99 S405 63 438 76 S491 92 525 48 S579 65 612 34 S666 45 700 19" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <circle cx="612" cy="34" r="5" fill="white" stroke="currentColor" strokeWidth="3" />
          </svg>
          <div className="absolute inset-x-0 bottom-0 flex justify-between text-xs text-slate-400">
            {["01 May", "05 May", "10 May", "15 May", "20 May", "25 May", "30 May"].map((day) => <span key={day}>{day}</span>)}
          </div>
        </div>
      </div>
    </div>
  );
}