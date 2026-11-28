import React, { useEffect, useMemo, useState } from "react";
import { Panel } from "./Panel";
import { Icon } from "./Icon";

const MCP_URL = import.meta.env.VITE_MCP_URL ?? "http://localhost:8001";
const SCHEMA_ENDPOINT = "/api/mcp/schema/visualizer";

const CARD_WIDTH = 230;
const HEADER_HEIGHT = 104;
const ROW_HEIGHT = 33;

export interface SchemaField {
  name: string;
  type: string;
  key?: "PK" | "FK" | string;
}

export interface SchemaTable {
  name: string;
  label: string;
  description: string;
  x: number;
  y: number;
  fields: SchemaField[];
}

export interface SchemaRelation {
  from: string;
  to: string;
  from_column: string;
  to_column: string;
  path?: string;
}

export interface VisualizerSchemaResponse {
  schemaTables: SchemaTable[];
  schemaRelations: SchemaRelation[];
}

function getFieldAnchorY(table: SchemaTable | undefined, columnName: string): number {
  if (!table) return 100;
  const fieldIndex = table.fields.findIndex((f) => f.name === columnName);
  const safeIndex = fieldIndex >= 0 ? fieldIndex : 0;
  return table.y + HEADER_HEIGHT + safeIndex * ROW_HEIGHT + ROW_HEIGHT / 2;
}

function buildRelationPath(
  relation: SchemaRelation,
  tableMap: Map<string, SchemaTable>
): string {
  if (relation.path) return relation.path;

  const fromTable = tableMap.get(relation.from);
  const toTable = tableMap.get(relation.to);
  if (!fromTable || !toTable) return "";

  const y1 = getFieldAnchorY(fromTable, relation.from_column);
  const y2 = getFieldAnchorY(toTable, relation.to_column);

  const fromCenterX = fromTable.x + CARD_WIDTH / 2;
  const toCenterX = toTable.x + CARD_WIDTH / 2;

  const x1 = fromCenterX <= toCenterX ? fromTable.x + CARD_WIDTH : fromTable.x;
  const x2 = fromCenterX <= toCenterX ? toTable.x : toTable.x + CARD_WIDTH;

  const deltaX = Math.abs(x2 - x1);
  const curveOffset = Math.max(48, Math.min(140, deltaX * 0.45));
  const cp1X = x1 <= x2 ? x1 + curveOffset : x1 - curveOffset;
  const cp2X = x1 <= x2 ? x2 - curveOffset : x2 + curveOffset;

  return `M ${x1} ${y1} C ${cp1X} ${y1}, ${cp2X} ${y2}, ${x2} ${y2}`;
}

function SchemaCard({ table }: { table: SchemaTable }) {
  return (
    <article
      className="absolute w-[230px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_10px_35px_rgba(15,23,42,0.08)]"
      style={{ left: table.x, top: table.y }}
    >
      <div className="border-b border-slate-100 bg-slate-50/80 px-4 py-3.5">
        <div className="flex items-center gap-2">
          <div className="grid size-8 place-items-center rounded-lg bg-slate-900 text-white">
            <Icon name="database" className="size-4" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold text-slate-900">{table.label}</div>
            <div className="truncate font-mono text-[10px] text-slate-400">{table.name}</div>
          </div>
        </div>
        <p className="mt-2 text-[10px] leading-relaxed text-slate-500">{table.description}</p>
      </div>
      <div className="divide-y divide-slate-100 px-1">
        {table.fields.map((field) => (
          <div key={field.name} className="flex items-center gap-2 px-3 py-2">
            <span
              className={`w-6 text-[8px] font-bold ${
                field.key === "PK"
                  ? "text-orange-600"
                  : field.key === "FK"
                  ? "text-indigo-600"
                  : "text-slate-300"
              }`}
            >
              {field.key ?? "—"}
            </span>
            <span className="min-w-0 flex-1 truncate font-mono text-[10px] font-semibold text-slate-700">
              {field.name}
            </span>
            <span className="font-mono text-[9px] text-slate-400">{field.type}</span>
          </div>
        ))}
      </div>
    </article>
  );
}

export function DatabaseSchema() {
  const [schemaTables, setSchemaTables] = useState<SchemaTable[]>([]);
  const [schemaRelations, setSchemaRelations] = useState<SchemaRelation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSchema() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`${MCP_URL}${SCHEMA_ENDPOINT}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({}),
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Error HTTP ${response.status} al consultar el esquema vía MCP`);
        }

        const data: VisualizerSchemaResponse = await response.json();
        setSchemaTables(Array.isArray(data.schemaTables) ? data.schemaTables : []);
        setSchemaRelations(Array.isArray(data.schemaRelations) ? data.schemaRelations : []);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError(
            err instanceof Error
              ? err.message
              : `No se pudo obtener el esquema desde ${MCP_URL}${SCHEMA_ENDPOINT}`
          );
        }
      } finally {
        setLoading(false);
      }
    }

    loadSchema();
    return () => controller.abort();
  }, []);

  const totalFields = useMemo(
    () => schemaTables.reduce((acc, table) => acc + table.fields.length, 0),
    [schemaTables]
  );

  const canvasDimensions = useMemo(() => {
    if (schemaTables.length === 0) {
      return { width: 1270, height: 790 };
    }
    const maxRight = Math.max(...schemaTables.map((t) => t.x + CARD_WIDTH + 80));
    const maxBottom = Math.max(
      ...schemaTables.map(
        (t) => t.y + HEADER_HEIGHT + t.fields.length * ROW_HEIGHT + 80
      )
    );
    return {
      width: Math.max(1270, maxRight),
      height: Math.max(790, maxBottom),
    };
  }, [schemaTables]);

  const tableMap = useMemo(() => {
    const map = new Map<string, SchemaTable>();
    for (const table of schemaTables) {
      map.set(table.name, table);
    }
    return map;
  }, [schemaTables]);

  const renderedRelations = useMemo(
    () =>
      schemaRelations.map((relation, idx) => ({
        id: `${relation.from}-${relation.from_column}-${relation.to}-${relation.to_column}-${idx}`,
        path: buildRelationPath(relation, tableMap),
      })),
    [schemaRelations, tableMap]
  );

  return (
    <>
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-orange-600">
            <Icon name="database" className="size-4" />
            Arquitectura de datos
          </div>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">
            Diseño de la base de datos
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-500">
            Explora las tablas, sus campos y las conexiones obtenidas desde el backend en tiempo real.
          </p>
        </div>
        <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700">
          <span className="size-2 rounded-full bg-emerald-500" />
          Vista de solo lectura
        </div>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-3">
        {[
          { value: String(schemaTables.length), label: "Tablas", note: "Estructuras principales" },
          { value: String(schemaRelations.length), label: "Relaciones", note: "Conexiones activas" },
          { value: String(totalFields), label: "Campos", note: "Columnas documentadas" },
        ].map((item) => (
          <Panel key={item.label} className="flex items-center gap-4 p-5">
            <div className="grid size-12 place-items-center rounded-xl bg-orange-50 font-mono text-xl font-bold text-orange-600">
              {loading ? "…" : item.value}
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900">{item.label}</div>
              <div className="mt-0.5 text-xs text-slate-400">{item.note}</div>
            </div>
          </Panel>
        ))}
      </div>

      <Panel className="mt-5 overflow-hidden">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <div className="text-sm font-semibold text-slate-900">Mapa de relaciones</div>
            <div className="mt-1 text-xs text-slate-500">
              Desplázate horizontalmente para explorar el esquema completo.
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[10px] font-semibold text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="font-bold text-orange-600">PK</span> Clave primaria
            </span>
            <span className="flex items-center gap-1.5">
              <span className="font-bold text-indigo-600">FK</span> Clave foránea
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-px w-6 bg-orange-400" /> Relación
            </span>
          </div>
        </div>

        {loading ? (
          <div className="flex h-[320px] items-center justify-center bg-slate-50 text-xs font-medium text-slate-500">
            Consultando esquema en {MCP_URL}
            {SCHEMA_ENDPOINT}...
          </div>
        ) : error ? (
          <div className="flex h-[320px] flex-col items-center justify-center gap-2 bg-slate-50 px-6 text-center">
            <div className="text-sm font-semibold text-rose-600">Error al cargar el esquema</div>
            <p className="max-w-md font-mono text-xs text-slate-600">{error}</p>
            <p className="text-[11px] text-slate-400">
              Verifica que el servicio MCP esté activo en {MCP_URL} y tenga CORS habilitado.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto bg-slate-50">
            <div
              className="relative bg-[radial-gradient(circle_at_1px_1px,rgb(203_213_225/0.7)_1px,transparent_0)] bg-[size:20px_20px]"
              style={{
                width: `${canvasDimensions.width}px`,
                height: `${canvasDimensions.height}px`,
              }}
            >
              <svg
                className="pointer-events-none absolute inset-0 size-full"
                viewBox={`0 0 ${canvasDimensions.width} ${canvasDimensions.height}`}
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <marker id="relationDot" markerWidth="8" markerHeight="8" refX="4" refY="4">
                    <circle cx="4" cy="4" r="3" fill="#f97316" />
                  </marker>
                </defs>
                {renderedRelations.map(
                  (rel) =>
                    rel.path && (
                      <path
                        key={rel.id}
                        d={rel.path}
                        stroke="#fb923c"
                        strokeWidth="1.5"
                        markerStart="url(#relationDot)"
                        markerEnd="url(#relationDot)"
                      />
                    )
                )}
              </svg>
              {schemaTables.map((table) => (
                <SchemaCard key={table.name} table={table} />
              ))}
            </div>
          </div>
        )}
      </Panel>

      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4 text-xs leading-relaxed text-blue-800">
        <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-blue-100 text-blue-700">
          <Icon name="database" className="size-4" />
        </div>
        <p>
          <strong className="font-semibold">Documentación visual.</strong> Esta vista representa la
          estructura lógica del sistema y no permite crear, editar ni eliminar tablas o registros.
        </p>
      </div>
    </>
  );
}