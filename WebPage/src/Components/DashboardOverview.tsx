import React from "react";
import { Panel } from "./Panel";
import { SectionHeader } from "./SectionHeader";
import { Icon } from "./Icon";

interface DashboardOverviewProps {
  stockItems: any[];
  currencies: any[];
}

export function DashboardOverview({ stockItems, currencies }: DashboardOverviewProps) {
  return (
    <>
      <div className="mt-5 grid gap-5 xl:grid-cols-[1.45fr_1fr]">
        <Panel className="overflow-hidden">
          <div className="p-5 sm:p-6">
            <SectionHeader
              title="Alertas de inventario"
              subtitle="Productos que requieren reposición inmediata"
              action="Gestionar inventario"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left">
              <thead className="border-y border-slate-100 bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-6 py-3">Producto</th>
                  <th className="px-4 py-3">Ubicación</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Demanda</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stockItems.map((item) => (
                  <tr key={item.sku} className="transition hover:bg-slate-50/80">
                    <td className="px-6 py-4">
                      <div className="text-sm font-semibold text-slate-800">{item.product}</div>
                      <div className="mt-0.5 text-xs text-slate-400">{item.sku}</div>
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">{item.location}</td>
                    <td className={`px-4 py-4 text-sm font-bold ${item.stock < 4 ? "text-rose-600" : "text-amber-600"}`}>
                      {item.stock} u.
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">{item.demand}</td>
                    <td className="px-4 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.status === "Sin stock" ? "bg-rose-50 text-rose-700" : item.status === "Crítico" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600"}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-slate-400">
                      <Icon name="more" className="size-5" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel className="p-5 sm:p-6">
          <SectionHeader
            title="Mercado de divisas"
            subtitle="Tipos de cambio frente al USD · en vivo"
            action="Ver mercados"
          />
          <div className="mt-6 divide-y divide-slate-100">
            {currencies.map((currency) => (
              <div key={currency.currency} className="flex items-center gap-3 py-4 first:pt-0 last:pb-0">
                <div className="grid size-10 place-items-center rounded-xl bg-slate-100 text-xs font-bold text-slate-600">
                  {currency.flag}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold">{currency.currency}</div>
                  <div className="text-xs text-slate-400">{currency.country}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-sm font-semibold">{currency.rate}</div>
                  <div className={`mt-0.5 text-xs font-semibold ${currency.change === "Base" ? "text-slate-400" : currency.positive ? "text-emerald-600" : "text-rose-600"}`}>
                    {currency.change}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">
            Última actualización: hoy, 09:42 UTC. Los valores se actualizan cada 15 minutos.
          </div>
        </Panel>
      </div>

      <div className="mt-5 grid gap-5 pb-8 md:grid-cols-3">
        <Panel className="p-5">
          <div className="flex items-start justify-between">
            <div className="grid size-10 place-items-center rounded-xl bg-rose-50 text-rose-600">
              <Icon name="arrowDown" className="size-5" />
            </div>
            <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700">-22.4%</span>
          </div>
          <div className="mt-5 text-sm font-semibold text-slate-900">Caída detectada en Barcelona</div>
          <p className="mt-2 text-xs leading-relaxed text-slate-500">Las ventas de la tienda Diagonal cayeron durante 6 días consecutivos.</p>
          <button className="mt-4 text-xs font-semibold text-slate-900">Analizar causa →</button>
        </Panel>

        <Panel className="p-5">
          <div className="flex items-start justify-between">
            <div className="grid size-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
              <Icon name="arrowUp" className="size-5" />
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">Oportunidad</span>
          </div>
          <div className="mt-5 text-sm font-semibold text-slate-900">Mayor demanda en México</div>
          <p className="mt-2 text-xs leading-relaxed text-slate-500">La categoría calzado creció 31%. Reasignar stock podría sumar $42k.</p>
          <button className="mt-4 text-xs font-semibold text-slate-900">Ver recomendación →</button>
        </Panel>

        <Panel className="border-slate-900 bg-slate-950 p-5 text-white">
          <div className="flex items-start justify-between">
            <div className="grid size-10 place-items-center rounded-xl bg-orange-500 text-white">
              <Icon name="sparkles" className="size-5" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-orange-400">Análisis IA</span>
          </div>
          <div className="mt-5 text-sm font-semibold">Recomendación de la semana</div>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">Aumenta un 12% el inventario en Madrid y CDMX antes del próximo ciclo.</p>
          <button className="mt-4 text-xs font-semibold text-orange-400">Explorar escenario →</button>
        </Panel>
      </div>
    </>
  );
}