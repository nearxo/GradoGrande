import json
import os
import random
from datetime import datetime, timedelta, timezone
from typing import Any

import requests

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434").rstrip("/")
OLLAMA_CHAT_URL = f"{OLLAMA_BASE_URL}/api/chat"
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "qwen3.5:4b")
OUTPUT_JSON_PATH = os.getenv("OUTPUT_JSON_PATH", "datos_seed.json")


def _safe_float(val: Any, default: float) -> float:
    try:
        num = float(val)
        return num if num == num else default
    except (TypeError, ValueError):
        return default


def _safe_int(val: Any, default: int) -> int:
    try:
        return int(float(val))
    except (TypeError, ValueError):
        return default


def ask_qwen_structured(
    prompt: str, json_schema: dict[str, Any], temperature: float = 0.7
) -> dict[str, Any]:
    """Consulta Ollama vía /api/chat forzando español y esquema JSON."""
    payload = {
        "model": OLLAMA_MODEL,
        "messages": [
            {
                "role": "system",
                "content": (
                    "Eres un generador de datos sintéticos realistas en español. "
                    "Devuelve únicamente un objeto JSON válido que cumpla estrictamente el esquema."
                ),
            },
            {"role": "user", "content": prompt},
        ],
        "format": json_schema,
        "think": False,
        "stream": False,
        "options": {
            "temperature": temperature,
            "num_ctx": 4096,
        },
    }

    resp = requests.post(OLLAMA_CHAT_URL, json=payload, timeout=240)
    if not resp.ok:
        raise RuntimeError(f"Error HTTP {resp.status_code} en {OLLAMA_CHAT_URL}: {resp.text}")

    body = resp.json()
    content = (body.get("message") or {}).get("content", "").strip()
    if not content:
        raise RuntimeError(f"Respuesta vacía del modelo ({OLLAMA_MODEL}): {body}")

    parsed = json.loads(content)
    if not isinstance(parsed, dict):
        raise RuntimeError(f"La respuesta JSON no es un objeto: {parsed}")
    return parsed


def build_paises_y_monedas() -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Construye registros base de paises y monedas con FK pais_id."""
    catalogo = [
        ("Colombia", "COL", "Peso colombiano", "$", 4350.0),
        ("México", "MEX", "Peso mexicano", "$", 20.3),
        ("Chile", "CHL", "Peso chileno", "$", 970.0),
        ("Perú", "PER", "Sol", "S/", 3.75),
        ("España", "ESP", "Euro", "€", 0.92),
    ]

    paises: list[dict[str, Any]] = []
    monedas: list[dict[str, Any]] = []

    for idx, (nombre, iso, nom_moneda, simbolo, tasa) in enumerate(catalogo, start=1):
        paises.append(
            {
                "id": idx,
                "nombre": nombre,
                "codigo_iso": iso,
            }
        )
        monedas.append(
            {
                "id": idx,
                "pais_id": idx,
                "nombre_moneda": nom_moneda,
                "simbolo": simbolo,
                "tasa_cambio_usd": tasa,
            }
        )

    return paises, monedas


def build_productos(count: int = 8) -> list[dict[str, Any]]:
    """Genera productos con el LLM y calcula utilidad = precio - coste."""
    print(f"[productos] Solicitando {count} productos a {OLLAMA_MODEL}...")
    schema = {
        "type": "object",
        "properties": {
            "productos": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "nombre": {"type": "string"},
                        "precio": {"type": "number"},
                        "coste": {"type": "number"},
                        "cantidad_producida": {"type": "integer"},
                    },
                    "required": ["nombre", "precio", "coste", "cantidad_producida"],
                },
            }
        },
        "required": ["productos"],
    }

    prompt = (
        f"Genera {count} productos comerciales realistas de tecnología, periféricos y oficina en español. "
        "Los valores de 'precio' y 'coste' deben estar en USD (precio siempre mayor al coste) "
        "y 'cantidad_producida' debe ser un entero entre 80 y 1500."
    )

    data = ask_qwen_structured(prompt, schema, temperature=0.8)
    raw_items = data.get("productos") or []

    productos: list[dict[str, Any]] = []
    for idx, item in enumerate(raw_items, start=1):
        if not isinstance(item, dict):
            continue
        nombre = str(item.get("nombre") or f"Producto {idx}").strip()
        coste = round(max(1.0, _safe_float(item.get("coste"), 15.0)), 2)
        precio = round(max(coste + 5.0, _safe_float(item.get("precio"), coste * 1.6)), 2)
        utilidad = round(precio - coste, 2)
        cantidad_producida = max(1, _safe_int(item.get("cantidad_producida"), 200))

        productos.append(
            {
                "id": idx,
                "nombre": nombre,
                "precio": precio,
                "cantidad_producida": cantidad_producida,
                "coste": coste,
                "utilidad": utilidad,
            }
        )

    return productos


def build_puntos_de_venta(
    paises: list[dict[str, Any]], per_country: int = 2
) -> list[dict[str, Any]]:
    """Genera puntos de venta por país con FK pais_id."""
    schema = {
        "type": "object",
        "properties": {
            "locales": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "nombre_local": {"type": "string"},
                        "localizacion_detallada": {"type": "string"},
                    },
                    "required": ["nombre_local", "localizacion_detallada"],
                },
            }
        },
        "required": ["locales"],
    }

    puntos: list[dict[str, Any]] = []
    next_id = 1

    for pais in paises:
        pais_id = pais["id"]
        nombre_pais = pais["nombre"]
        iso = pais["codigo_iso"]
        print(f"[puntos_de_venta] Generando {per_country} locales para {nombre_pais} ({iso})...")

        prompt = (
            f"Genera {per_country} tiendas o sucursales físicas realistas en {nombre_pais} ({iso}). "
            "Incluye 'nombre_local' comercial y 'localizacion_detallada' con ciudad, zona/barrio y dirección en español."
        )
        data = ask_qwen_structured(prompt, schema, temperature=0.75)
        locales = data.get("locales") or []

        for loc in locales:
            if not isinstance(loc, dict):
                continue
            puntos.append(
                {
                    "id": next_id,
                    "pais_id": pais_id,
                    "nombre_local": str(
                        loc.get("nombre_local") or f"Sucursal {nombre_pais} {next_id}"
                    ).strip(),
                    "localizacion_detallada": str(
                        loc.get("localizacion_detallada")
                        or f"Zona comercial principal, {nombre_pais}"
                    ).strip(),
                }
            )
            next_id += 1

    return puntos


def build_inventario(
    puntos: list[dict[str, Any]], productos: list[dict[str, Any]]
) -> list[dict[str, Any]]:
    """Genera inventario sin duplicar (punto_venta_id, producto_id) ni superar cantidad_producida."""
    if not puntos or not productos:
        return []

    assigned_by_prod: dict[int, int] = {p["id"]: 0 for p in productos}
    seen_pairs: set[tuple[int, int]] = set()
    inventario: list[dict[str, Any]] = []
    next_id = 1

    for pv in puntos:
        pv_id = pv["id"]
        sample_size = max(1, random.randint(len(productos) // 2, len(productos)))
        for prod in random.sample(productos, k=sample_size):
            prod_id = prod["id"]
            cant_prod = prod["cantidad_producida"]
            pair = (pv_id, prod_id)

            if pair in seen_pairs:
                continue

            disponible = max(0, cant_prod - assigned_by_prod[prod_id])
            if disponible == 0:
                continue

            max_para_tienda = max(1, min(disponible, cant_prod // max(1, len(puntos))))
            stock = random.randint(1, max_para_tienda)

            inventario.append(
                {
                    "id": next_id,
                    "punto_venta_id": pv_id,
                    "producto_id": prod_id,
                    "stock_actual": stock,
                }
            )
            seen_pairs.add(pair)
            assigned_by_prod[prod_id] += stock
            next_id += 1

    return inventario


def build_saved_charts(count: int = 4) -> list[dict[str, Any]]:
    """Genera configuraciones de gráficos con config en JSON string y fechas ISO."""
    print(f"[saved_charts] Solicitando {count} configuraciones de gráficos a {OLLAMA_MODEL}...")
    schema = {
        "type": "object",
        "properties": {
            "charts": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "id": {"type": "string"},
                        "name": {"type": "string"},
                        "chartType": {"type": "string", "enum": ["bar", "line", "pie", "area"]},
                        "xKey": {"type": "string"},
                        "yKey": {"type": "string"},
                        "aggregation": {"type": "string", "enum": ["sum", "avg", "count"]},
                    },
                    "required": ["id", "name", "chartType", "xKey", "yKey", "aggregation"],
                },
            }
        },
        "required": ["charts"],
    }

    prompt = (
        f"Genera {count} configuraciones de gráficos analíticos en español sobre utilidad por país, "
        "precio vs coste de productos y stock por punto de venta. El campo 'id' en snake_case sin espacios."
    )

    data = ask_qwen_structured(prompt, schema, temperature=0.6)
    raw_charts = data.get("charts") or []
    now = datetime.now(timezone.utc)
    charts: list[dict[str, Any]] = []

    for idx, ch in enumerate(raw_charts):
        if not isinstance(ch, dict):
            continue
        raw_id = str(ch.get("id") or f"chart_{idx + 1}").strip().replace(" ", "_")
        chart_id = f"{raw_id}_{random.randint(100, 999)}"
        name = str(ch.get("name") or f"Gráfico {idx + 1}").strip()

        chart_type = (
            ch.get("chartType")
            if ch.get("chartType") in {"bar", "line", "pie", "area"}
            else "bar"
        )
        agg = (
            ch.get("aggregation")
            if ch.get("aggregation") in {"sum", "avg", "count"}
            else "sum"
        )

        config_obj = {
            "type": chart_type,
            "xAxis": str(ch.get("xKey") or "pais"),
            "yAxis": str(ch.get("yKey") or "utilidad"),
            "agg": agg,
        }
        created = (now - timedelta(days=random.randint(1, 30))).isoformat()
        updated = now.isoformat()

        charts.append(
            {
                "id": chart_id,
                "name": name,
                "config": json.dumps(config_obj, ensure_ascii=False),
                "created_at": created,
                "updated_at": updated,
            }
        )

    return charts


def main() -> None:
    print(f"Modelo Ollama: {OLLAMA_MODEL} | Endpoint: {OLLAMA_CHAT_URL}")

    paises, monedas = build_paises_y_monedas()
    productos = build_productos(count=8)
    puntos_de_venta = build_puntos_de_venta(paises, per_country=2)
    inventario = build_inventario(puntos_de_venta, productos)
    saved_charts = build_saved_charts(count=4)

    payload = {
        "metadata": {
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "model": OLLAMA_MODEL,
        },
        "tables": {
            "paises": paises,
            "monedas": monedas,
            "productos": productos,
            "puntos_de_venta": puntos_de_venta,
            "inventario_puntos_de_venta": inventario,
            "saved_charts": saved_charts,
        },
    }

    abs_out = os.path.abspath(OUTPUT_JSON_PATH)
    with open(abs_out, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)

    print(f"\nJSON generado exitosamente en: {abs_out}")
    for table_name, rows in payload["tables"].items():
        print(f"  - {table_name}: {len(rows)} registros")


if __name__ == "__main__":
    main()