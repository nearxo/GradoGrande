export const navItems = [
  { label: "Resumen", icon: "grid" },
  { label: "Ventas", icon: "chart" },
  { label: "Puntos de venta", icon: "store" },
  { label: "Inventario", icon: "box" },
  { label: "Mercados", icon: "globe" },
  { label: "Reportes", icon: "file" },
  { label: "Nexora IA", icon: "sparkles" },
  { label: "Base de datos", icon: "database" },
];

export type SchemaField = {
  name: string;
  type: string;
  key?: "PK" | "FK";
};

export type SchemaTable = {
  name: string;
  label: string;
  description: string;
  fields: SchemaField[];
  x: number;
  y: number;
};

export const schemaTables: SchemaTable[] = [
  {
    name: "markets",
    label: "Mercados",
    description: "Países y regiones comerciales",
    x: 40,
    y: 50,
    fields: [
      { name: "id", type: "uuid", key: "PK" },
      { name: "name", type: "varchar" },
      { name: "country_code", type: "char(2)" },
      { name: "currency", type: "char(3)" },
      { name: "timezone", type: "varchar" },
    ],
  },
  {
    name: "stores",
    label: "Puntos de venta",
    description: "Tiendas físicas y digitales",
    x: 360,
    y: 50,
    fields: [
      { name: "id", type: "uuid", key: "PK" },
      { name: "market_id", type: "uuid", key: "FK" },
      { name: "name", type: "varchar" },
      { name: "city", type: "varchar" },
      { name: "status", type: "enum" },
    ],
  },
  {
    name: "orders",
    label: "Órdenes",
    description: "Transacciones de venta",
    x: 680,
    y: 50,
    fields: [
      { name: "id", type: "uuid", key: "PK" },
      { name: "store_id", type: "uuid", key: "FK" },
      { name: "customer_id", type: "uuid", key: "FK" },
      { name: "total_amount", type: "decimal" },
      { name: "created_at", type: "timestamp" },
    ],
  },
  {
    name: "order_items",
    label: "Detalle de orden",
    description: "Productos incluidos en cada orden",
    x: 1000,
    y: 50,
    fields: [
      { name: "id", type: "uuid", key: "PK" },
      { name: "order_id", type: "uuid", key: "FK" },
      { name: "product_id", type: "uuid", key: "FK" },
      { name: "quantity", type: "integer" },
      { name: "unit_price", type: "decimal" },
    ],
  },
  {
    name: "products",
    label: "Productos",
    description: "Catálogo global de productos",
    x: 40,
    y: 450,
    fields: [
      { name: "id", type: "uuid", key: "PK" },
      { name: "sku", type: "varchar" },
      { name: "name", type: "varchar" },
      { name: "category", type: "varchar" },
      { name: "base_price", type: "decimal" },
    ],
  },
  {
    name: "inventory",
    label: "Inventario",
    description: "Stock por producto y tienda",
    x: 360,
    y: 450,
    fields: [
      { name: "id", type: "uuid", key: "PK" },
      { name: "product_id", type: "uuid", key: "FK" },
      { name: "store_id", type: "uuid", key: "FK" },
      { name: "stock", type: "integer" },
      { name: "updated_at", type: "timestamp" },
    ],
  },
  {
    name: "customers",
    label: "Clientes",
    description: "Perfiles de compradores",
    x: 680,
    y: 450,
    fields: [
      { name: "id", type: "uuid", key: "PK" },
      { name: "email", type: "varchar" },
      { name: "full_name", type: "varchar" },
      { name: "country_code", type: "char(2)" },
      { name: "created_at", type: "timestamp" },
    ],
  },
  {
    name: "exchange_rates",
    label: "Tipos de cambio",
    description: "Conversión monetaria por mercado",
    x: 1000,
    y: 450,
    fields: [
      { name: "id", type: "uuid", key: "PK" },
      { name: "market_id", type: "uuid", key: "FK" },
      { name: "currency", type: "char(3)" },
      { name: "rate_usd", type: "decimal" },
      { name: "effective_at", type: "timestamp" },
    ],
  },
];

export const schemaRelations = [
  { path: "M270 170 H360", from: "markets", to: "stores" },
  { path: "M590 170 H680", from: "stores", to: "orders" },
  { path: "M910 170 H1000", from: "orders", to: "order_items" },
  { path: "M795 450 V330 H795 V290", from: "customers", to: "orders" },
  { path: "M270 570 H360", from: "products", to: "inventory" },
  { path: "M475 450 V350 H475 V290", from: "inventory", to: "stores" },
  { path: "M155 450 V350 H1115 V290", from: "products", to: "order_items" },
  { path: "M155 290 V370 H1115 V450", from: "markets", to: "exchange_rates" },
];

export const metrics = [
  {
    label: "Ventas totales",
    value: "$2.48M",
    change: "+12.5%",
    note: "vs. periodo anterior",
    icon: "chart",
    positive: true,
  },
  {
    label: "Órdenes",
    value: "18,429",
    change: "+8.2%",
    note: "1,398 nuevas",
    icon: "file",
    positive: true,
  },
  {
    label: "Ticket promedio",
    value: "$134.67",
    change: "+3.8%",
    note: "vs. $129.74",
    icon: "store",
    positive: true,
  },
  {
    label: "Unidades sin stock",
    value: "326",
    change: "+18.3%",
    note: "requiere atención",
    icon: "box",
    positive: false,
  },
];

export const locations = [
  { city: "Nueva York", country: "Estados Unidos", code: "US", sales: "$428,320", value: "17.3%", width: "w-full" },
  { city: "Madrid", country: "España", code: "ES", sales: "$312,180", value: "12.6%", width: "w-3/4" },
  { city: "Ciudad de México", country: "México", code: "MX", sales: "$286,450", value: "11.5%", width: "w-2/3" },
  { city: "São Paulo", country: "Brasil", code: "BR", sales: "$239,810", value: "9.7%", width: "w-1/2" },
];

export const stockItems = [
  { product: "Zapatilla Urban X", sku: "URB-X-042", location: "Madrid Centro", stock: 0, demand: "Alta", status: "Sin stock" },
  { product: "Chaqueta North", sku: "JKT-N-118", location: "CDMX Polanco", stock: 3, demand: "Alta", status: "Crítico" },
  { product: "Mochila Transit", sku: "BAG-T-304", location: "São Paulo", stock: 5, demand: "Media", status: "Crítico" },
  { product: "Gorra Essential", sku: "CAP-E-092", location: "Nueva York", stock: 8, demand: "Alta", status: "Bajo" },
];

export const currencies = [
  { flag: "US", currency: "USD", country: "Estados Unidos", rate: "1.0000", change: "Base", positive: true },
  { flag: "EU", currency: "EUR", country: "Eurozona", rate: "0.9214", change: "+0.24%", positive: true },
  { flag: "MX", currency: "MXN", country: "México", rate: "17.083", change: "-0.41%", positive: false },
  { flag: "BR", currency: "BRL", country: "Brasil", rate: "5.1428", change: "+0.18%", positive: true },
];