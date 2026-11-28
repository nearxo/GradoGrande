import { useState } from "react";
import { navItems, metrics, locations, stockItems, currencies, schemaRelations, schemaTables } from "./mockData";
import { Icon } from "./Components/Icon";
import { Panel } from "./Components/Panel";
import { SectionHeader } from "./Components/SectionHeader";
import { MetricCard } from "./Components/MetricCard";
import { SalesChart } from "./Components/SalesChart";
import { AiAnalyticsStudio } from "./Components/AiAnalyticsStudio";
import { DashboardOverview } from "./Components/DashboardOverview";
import { DatabaseSchema } from "./Components/DatabaseSchema";

export default function App() {
  const [activeNav, setActiveNav] = useState("Resumen");
  const [period, setPeriod] = useState("Últimos 30 días");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* ASIDE / SIDEBAR */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-20 items-center border-b border-slate-100 px-6">
          <div className="grid size-9 place-items-center rounded-xl bg-orange-500 text-base font-bold text-white shadow-lg shadow-orange-200">N</div>
          <div className="ml-3">
            <div className="font-semibold tracking-tight text-slate-950">Nexora</div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">Global commerce</div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-6">
          <div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Navegación</div>
          <div className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.label}
                onClick={() => setActiveNav(item.label)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  activeNav === item.label ? "bg-orange-50 text-orange-700" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon name={item.icon} className="size-[18px]" />
                {item.label}
                {item.label === "Inventario" && (
                  <span className="ml-auto rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">12</span>
                )}
              </button>
            ))}
          </div>
        </nav>

        <div className="m-4 rounded-2xl bg-slate-950 p-4 text-white">
          <div className="flex size-8 items-center justify-center rounded-lg bg-white/10 text-orange-400"><Icon name="sparkles" className="size-4" /></div>
          <div className="mt-4 text-sm font-semibold">Centro de análisis</div>
          <div className="mt-1 text-xs leading-relaxed text-slate-400">Explora recomendaciones basadas en tus datos.</div>
          <button className="mt-4 text-xs font-semibold text-orange-400">Ver análisis →</button>
        </div>

        <div className="flex items-center gap-3 border-t border-slate-100 p-4">
          <div className="grid size-9 place-items-center rounded-full bg-slate-200 text-xs font-bold text-slate-600">AM</div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold">Ana Martínez</div>
            <div className="truncate text-xs text-slate-400">Administradora</div>
          </div>
          <Icon name="settings" className="size-4 text-slate-400" />
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3 lg:hidden">
            <div className="grid size-9 place-items-center rounded-xl bg-orange-500 font-bold text-white">N</div>
            <span className="font-semibold">Nexora</span>
          </div>
          <div className="relative hidden w-full max-w-sm md:block">
            <Icon name="search" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-orange-300 focus:bg-white focus:ring-4 focus:ring-orange-50" placeholder="Buscar productos, tiendas o reportes..." />
          </div>
          <div className="ml-auto flex items-center gap-2 sm:gap-4">
            <button className="relative grid size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50">
              <Icon name="bell" className="size-4" />
              <span className="absolute right-2 top-2 size-2 rounded-full border-2 border-white bg-orange-500" />
            </button>
            <div className="hidden h-8 w-px bg-slate-200 sm:block" />
            <button className="hidden items-center gap-2 text-sm font-medium text-slate-600 sm:flex">
              Global <Icon name="chevron" className="size-4" />
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-[1600px] px-4 py-7 sm:px-8">
          {activeNav === "Resumen" && (
            <>
              <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
                <div>
                  <div className="text-sm font-medium text-orange-600">Panel ejecutivo</div>
                  <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Buenos días, Ana</h1>
                  <p className="mt-2 text-sm text-slate-500">Este es el rendimiento global de tu negocio hoy.</p>
                </div>
                <div className="flex gap-2">
                  <button className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50">
                    <Icon name="calendar" className="size-4" />
                    {period}
                    <Icon name="chevron" className="size-4" />
                  </button>
                  <button
                    onClick={() => setPeriod(period === "Últimos 30 días" ? "Este trimestre" : "Últimos 30 días")}
                    className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-200 transition hover:bg-slate-800"
                  >
                    Actualizar
                  </button>
                </div>
              </div>

              <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {metrics.map((metric) => <MetricCard key={metric.label} metric={metric} />)}
              </div>

              <AiAnalyticsStudio />

              <div className="mt-5 grid gap-5 xl:grid-cols-[1.7fr_1fr]">
                <Panel className="p-5 sm:p-6">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <SectionHeader title="Evolución de ventas" subtitle="Ingresos consolidados de todos los mercados" />
                    <div className="flex items-center gap-4 text-xs font-medium">
                      <span className="flex items-center gap-2 text-slate-600"><span className="size-2 rounded-full bg-orange-500" />Actual</span>
                      <span className="flex items-center gap-2 text-slate-400"><span className="size-2 rounded-full bg-slate-300" />Anterior</span>
                    </div>
                  </div>
                  <div className="mt-5 flex items-end gap-3">
                    <div className="text-3xl font-semibold tracking-tight">$842,390</div>
                    <div className="mb-1 flex items-center gap-1 text-sm font-semibold text-emerald-600"><Icon name="arrowUp" className="size-3" />14.2%</div>
                  </div>
                  <SalesChart />
                </Panel>

                <Panel className="p-5 sm:p-6">
                  <SectionHeader title="Principales puntos de venta" subtitle="Participación sobre ventas totales" action="Ver todos" />
                  <div className="mt-6 space-y-5">
                    {locations.map((location, index) => (
                      <div key={location.city}>
                        <div className="flex items-center gap-3">
                          <div className={`grid size-9 place-items-center rounded-full text-[10px] font-bold ${index === 0 ? "bg-orange-100 text-orange-700" : "bg-slate-100 text-slate-600"}`}>{location.code}</div>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-semibold text-slate-800">{location.city}</div>
                            <div className="text-xs text-slate-400">{location.country}</div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-semibold">{location.sales}</div>
                            <div className="text-xs text-slate-400">{location.value}</div>
                          </div>
                        </div>
                        <div className="ml-12 mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                          <div className={`h-full rounded-full ${location.width} ${index === 0 ? "bg-orange-500" : "bg-slate-300"}`} />
                        </div>
                      </div>
                    ))}
                  </div>
                </Panel>
              </div>

              <DashboardOverview stockItems={stockItems} currencies={currencies} />
            </>
          )}

          {activeNav === "Base de datos" && (
            <DatabaseSchema schemaRelations={schemaRelations} schemaTables={schemaTables} />
          )}
        </main>
      </div>
    </div>
  );
}