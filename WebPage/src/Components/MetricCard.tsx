
import { Panel } from "./Panel";
import { Icon } from "./Icon";

export function MetricCard({ metric }) {
  return (
    <Panel className="group p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-200/60">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium text-slate-500">{metric.label}</div>
        <div className="grid size-9 place-items-center rounded-xl bg-slate-50 text-slate-500 group-hover:bg-orange-50 group-hover:text-orange-600">
          <Icon name={metric.icon} className="size-4" />
        </div>
      </div>
      <div className="mt-4 text-3xl font-semibold tracking-tight text-slate-950">{metric.value}</div>
      <div className="mt-3 flex items-center gap-2">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${
            metric.positive ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
          }`}
        >
          <Icon name={metric.positive ? "arrowUp" : "arrowDown"} className="size-3" />
          {metric.change}
        </span>
        <span className="text-xs text-slate-400">{metric.note}</span>
      </div>
    </Panel>
  );
}