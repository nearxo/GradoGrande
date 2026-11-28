import { useEffect, useRef, useState, type FormEvent } from "react";
import { Icon } from "./Icon";

type ChartKind = "Barras" | "Línea";

type ChatMessage = {
  id: number;
  role: "user" | "assistant";
  content: string;
};

// Configuración del servidor
const MCP_URL = "http://127.0.0.1:8001";

// Cambia esta ruta si tu servidor utiliza otro endpoint
const GENERAL_ENDPOINT = "/api/query";
const DATABASE_ENDPOINT = "/api/mcp/chat/schema";

const aiPresets = {
  sales: {
    title: "Ventas por mercado",
    subtitle: "Ingresos de los últimos 30 días · miles de USD",
    labels: ["EE. UU.", "España", "México", "Brasil", "Chile", "Colombia"],
    values: [428, 312, 286, 240, 164, 128],
    insight: "Estados Unidos lidera las ventas, pero México muestra el mayor ritmo de crecimiento del periodo.",
  },
  stock: {
    title: "Riesgo de quiebre de stock",
    subtitle: "Productos con inventario crítico por mercado",
    labels: ["España", "México", "Brasil", "EE. UU.", "Chile", "Colombia"],
    values: [82, 68, 54, 41, 26, 18],
    insight: "España concentra el 28% de las alertas. Conviene priorizar el reabastecimiento de Madrid Centro.",
  },
  performance: {
    title: "Rendimiento semanal de tiendas",
    subtitle: "Índice de ventas normalizado · últimas 6 semanas",
    labels: ["Sem 1", "Sem 2", "Sem 3", "Sem 4", "Sem 5", "Sem 6"],
    values: [58, 64, 61, 76, 81, 92],
    insight: "El rendimiento global acelera desde la semana 3 y cierra 14% por encima del objetivo.",
  },
};

function GeneratedChart({
  chart,
  kind,
}: {
  chart: typeof aiPresets[keyof typeof aiPresets];
  kind: ChartKind;
}) {
  const max = Math.max(...chart.values);
  const points = chart.values
    .map((value, index) => `${index * 100 + 50},${180 - (value / max) * 140}`)
    .join(" ");

  return (
    <div className="mt-6">
      <div className="flex h-56 items-end justify-between gap-3 border-b border-slate-200 px-2 pb-1">
        {kind === "Barras" ? (
          chart.values.map((value, index) => {
            const height = (value / max) * 150;
            return (
              <div key={chart.labels[index]} className="group flex h-full flex-1 flex-col items-center justify-end">
                <div className="mb-2 rounded-md bg-slate-900 px-2 py-1 text-[10px] font-semibold text-white opacity-0 transition group-hover:opacity-100">
                  {value}k
                </div>
                <svg className="h-40 w-full overflow-visible" viewBox="0 0 60 160" preserveAspectRatio="none">
                  <rect x="8" y={160 - height} width="44" height={height} rx="5" className="fill-orange-500 transition group-hover:fill-orange-600" />
                </svg>
              </div>
            );
          })
        ) : (
          <div className="relative h-full w-full">
            <div className="absolute inset-0 flex flex-col justify-around">
              {[0, 1, 2, 3].map((line) => <div key={line} className="border-t border-dashed border-slate-200" />)}
            </div>
            <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 600 200" preserveAspectRatio="none">
              <polyline points={points} fill="none" className="stroke-orange-500" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              {chart.values.map((value, index) => (
                <circle key={index} cx={index * 100 + 50} cy={180 - (value / max) * 140} r="5" className="fill-white stroke-orange-500" strokeWidth="3" />
              ))}
            </svg>
          </div>
        )}
      </div>
      <div className="mt-3 flex justify-between px-1 text-[10px] font-medium text-slate-400">
        {chart.labels.map((label) => <span key={label}>{label}</span>)}
      </div>
    </div>
  );
}

export function AiAnalyticsStudio() {
  const [query, setQuery] = useState("");
  const [chartKind, setChartKind] = useState<ChartKind>("Barras");

  // Historial de conversación
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: "assistant",
      content:
        "¡Hola! Soy Nexora IA. Puedes preguntarme lo que quieras sobre análisis de datos, bases de datos, Python, SQL o cualquier otro tema. ¿En qué trabajamos?"
    }
  ]);

  const [isThinking, setIsThinking] = useState(false);

  // false = Ollama normal
  // true = Ollama con esquema de base de datos
  const [databaseMode, setDatabaseMode] = useState(false);

  const chatListRef = useRef<HTMLDivElement>(null);

  const chart = aiPresets.sales;

  // Desplazar solo el contenedor de mensajes hacia el último mensaje
  useEffect(() => {
    const container = chatListRef.current;
    if (!container) return;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isThinking]);

  // ==========================================
  // ENVIAR PREGUNTA AL MCP
  // ==========================================

  async function generate(prompt: string) {
    const cleanPrompt = prompt.trim();

    if (!cleanPrompt || isThinking) return;

    const userMessage: ChatMessage = {
      id: Date.now(),
      role: "user",
      content: cleanPrompt
    };

    setMessages((previous) => [...previous, userMessage]);
    setQuery("");
    setIsThinking(true);

    try {
      const endpoint = databaseMode
        ? DATABASE_ENDPOINT
        : GENERAL_ENDPOINT;

      const response = await fetch(
        `${MCP_URL}${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            prompt: cleanPrompt
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || data.message || "Error en el servidor MCP"
        );
      }

      const aiResponse =
        data.response ||
        data.answer ||
        data.message;

      if (!aiResponse) {
        throw new Error(
          "El servidor respondió, pero no devolvió texto de la IA."
        );
      }

      setMessages((previous) => [
        ...previous,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: aiResponse
        }
      ]);

    } catch (error) {
      console.error("Error MCP:", error);

      const errorMessage =
        error instanceof Error
          ? error.message
          : "Error desconocido";

      setMessages((previous) => [
        ...previous,
        {
          id: Date.now() + 1,
          role: "assistant",
          content:
            `No pude completar la consulta.\n\n${errorMessage}\n\nVerifica que McpServer esté activo en ${MCP_URL}.`
        }
      ]);

    } finally {
      setIsThinking(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    generate(query);
  }

  const generalSuggestions = [
    "¿Qué puedes hacer?",
    "Explícame qué es un agente de IA",
    "Analiza estos datos",
    "Genera código Python para analizar información"
  ];

  const databaseSuggestions = [
    "¿Qué tablas tiene mi base de datos?",
    "Explícame la estructura de la base de datos",
    "¿Qué relaciones existen entre las tablas?",
    "¿Qué análisis puedo realizar con estos datos?"
  ];

  const suggestions = databaseMode
    ? databaseSuggestions
    : generalSuggestions;

  const darkScrollbarClasses =
    "[scrollbar-width:thin] [scrollbar-color:rgba(148,163,184,0.35)_transparent] hover:[scrollbar-color:rgba(249,115,22,0.75)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-white/5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-700/80 hover:[&::-webkit-scrollbar-thumb]:bg-orange-500/80";

  const lightScrollbarClasses =
    "[scrollbar-width:thin] [scrollbar-color:rgba(148,163,184,0.45)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-slate-100 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400";

  return (
    <section className="mt-5 overflow-hidden rounded-2xl bg-slate-950 text-white shadow-xl shadow-slate-200">

      <div className="grid xl:h-[760px] xl:grid-cols-[0.85fr_1.15fr]">

        {/* ================================= */}
        {/* CHAT */}
        {/* ================================= */}

        <div className="flex h-[760px] min-h-0 flex-col border-b border-white/10 p-5 sm:p-6 xl:h-full xl:border-b-0 xl:border-r">

          {/* CABECERA */}
          <div className="flex shrink-0 items-center gap-3">
            <div className="grid size-10 place-items-center rounded-xl bg-orange-500 shadow-lg shadow-orange-950/50">
              <Icon name="sparkles" className="size-5" />
            </div>

            <div className="min-w-0">
              <div className="font-semibold">
                Analista Nexora IA
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                MCP Server · Ollama · Qwen3
              </div>
            </div>
          </div>

          {/* MODO DE CONVERSACIÓN */}
          <div className="mt-4 shrink-0 rounded-xl border border-white/10 bg-white/5 p-3">
            <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Modo de consulta
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDatabaseMode(false)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  !databaseMode
                    ? "bg-orange-500 text-white"
                    : "bg-white/5 text-slate-400 hover:bg-white/10"
                }`}
              >
                <Icon name="message-circle" className="mr-1 inline size-3.5" />
                General
              </button>

              <button
                type="button"
                onClick={() => setDatabaseMode(true)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  databaseMode
                    ? "bg-orange-500 text-white"
                    : "bg-white/5 text-slate-400 hover:bg-white/10"
                }`}
              >
                <Icon name="database" className="mr-1 inline size-3.5" />
                Base de datos
              </button>
            </div>

            <p className="mt-2 text-[10px] text-slate-500">
              {databaseMode
                ? "Las preguntas se envían con el esquema actual de la base de datos."
                : "Conversación directa con el modelo local de Ollama."}
            </p>
          </div>

          {/* HISTORIAL CON SCROLL ESTILIZADO */}
          <div
            ref={chatListRef}
            className={`mt-4 min-h-0 flex-1 space-y-4 overflow-y-auto pr-2 ${darkScrollbarClasses}`}
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[92%] whitespace-pre-wrap break-words rounded-2xl p-4 text-sm leading-relaxed ${
                    message.role === "user"
                      ? "rounded-tr-sm bg-orange-500 text-white"
                      : "rounded-tl-sm bg-white/10 text-slate-200"
                  }`}
                >
                  {message.role === "assistant" && (
                    <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-orange-400">
                      <Icon name="sparkles" className="size-3" />
                      Nexora IA
                    </div>
                  )}

                  {message.content}
                </div>
              </div>
            ))}

            {isThinking && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-tl-sm bg-white/10 p-4 text-sm text-slate-300">
                  <span className="flex items-center gap-2">
                    <span className="size-2 animate-pulse rounded-full bg-orange-400" />
                    {databaseMode
                      ? "Consultando la base de datos..."
                      : "Ollama está pensando..."}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* SUGERENCIAS */}
          <div className="mt-4 shrink-0">
            <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Puedes comenzar preguntando
            </div>

            <div className="flex flex-wrap gap-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  disabled={isThinking}
                  onClick={() => generate(suggestion)}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-slate-300 transition hover:border-orange-400/50 hover:text-white disabled:opacity-40"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          {/* CAJA DE TEXTO */}
          <form
            onSubmit={submit}
            className="mt-3 flex shrink-0 items-end gap-2 rounded-2xl border border-white/10 bg-white/10 p-2 focus-within:border-orange-400/60"
          >
            <textarea
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.shiftKey
                ) {
                  event.preventDefault();
                  generate(query);
                }
              }}
              rows={2}
              disabled={isThinking}
              placeholder={
                databaseMode
                  ? "Pregunta algo sobre tu base de datos..."
                  : "Escribe cualquier pregunta..."
              }
              className={`max-h-28 min-h-11 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-white outline-none placeholder:text-slate-500 disabled:opacity-50 ${darkScrollbarClasses}`}
            />

            <button
              type="submit"
              aria-label="Enviar consulta"
              disabled={!query.trim() || isThinking}
              className="grid size-10 shrink-0 place-items-center rounded-xl bg-orange-500 text-white transition hover:bg-orange-600 disabled:opacity-40"
            >
              {isThinking ? (
                <Icon name="loader-circle" className="size-4 animate-spin" />
              ) : (
                <Icon name="arrowUp" className="size-4" />
              )}
            </button>
          </form>

          <div className="mt-2 shrink-0 text-center text-[10px] text-slate-500">
            Enter para enviar · Shift + Enter para nueva línea
          </div>

        </div>

        {/* ================================= */}
        {/* PANEL DE GRÁFICAS */}
        {/* ================================= */}

        <div className={`flex flex-col justify-between overflow-y-auto bg-white p-5 text-slate-900 sm:p-7 ${lightScrollbarClasses}`}>

          <div>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div>
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-orange-600">
                  <Icon name="chart-column" className="size-3" />
                  Visualización de referencia
                </div>

                <div className="mt-2 text-xl font-semibold tracking-tight">
                  {chart.title}
                </div>

                <div className="mt-1 text-xs text-slate-500">
                  {chart.subtitle}
                </div>
              </div>

              <div className="flex rounded-xl bg-slate-100 p-1">
                {(["Barras", "Línea"] as ChartKind[]).map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => setChartKind(kind)}
                    className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                      chartKind === kind
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {kind}
                  </button>
                ))}
              </div>
            </div>

            <GeneratedChart
              chart={chart}
              kind={chartKind}
            />
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-xl border border-orange-100 bg-orange-50 p-4">
            <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-orange-500 text-white">
              <Icon name="info" className="size-4" />
            </div>

            <div>
              <div className="text-xs font-bold text-orange-800">
                Gráfica de ejemplo
              </div>

              <p className="mt-1 text-xs leading-relaxed text-orange-900/70">
                Esta visualización utiliza los datos de ejemplo originales. Las respuestas del chat provienen directamente de Ollama.
              </p>
            </div>
          </div>

        </div>

      </div>

    </section>
  );
}