import sqlite3
import random

def inicializar_base_datos():
    # Conectar a SQLite (crea el archivo si no existe)
    conexion = sqlite3.connect("negocio_global.db")
    cursor = conexion.cursor()

    # Habilitar claves foráneas en SQLite
    cursor.execute("PRAGMA foreign_keys = ON;")

    print("--- 1. Creando Tablas ---")
    
    # Tabla de Países (Normalización recomendada)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS paises (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT NOT NULL UNIQUE,
            codigo_iso TEXT NOT NULL
        );
    """)

    # Tabla de Monedas vinculada a cada país
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS monedas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            pais_id INTEGER NOT NULL,
            nombre_moneda TEXT NOT NULL,
            simbolo TEXT NOT NULL,
            tasa_cambio_usd REAL NOT NULL,
            FOREIGN KEY (pais_id) REFERENCES paises(id) ON DELETE CASCADE
        );
    """)

    # Tabla de Productos (Catálogo maestro con costes, precios y utilidad)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS productos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT NOT NULL,
            precio REAL NOT NULL,
            cantidad_producida INTEGER NOT NULL,
            coste REAL NOT NULL,
            utilidad REAL NOT NULL
        );
    """)

    # Tabla de Puntos de Venta (Locales en varios países y ubicaciones detalladas)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS puntos_de_venta (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            pais_id INTEGER NOT NULL,
            nombre_local TEXT NOT NULL,
            localizacion_detallada TEXT NOT NULL,
            FOREIGN KEY (pais_id) REFERENCES paises(id) ON DELETE CASCADE
        );
    """)

    # Tabla Relacional: Inventario por Punto de Venta (Gestiona el stock de cada producto por local)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS inventario_puntos_de_venta (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            punto_venta_id INTEGER NOT NULL,
            producto_id INTEGER NOT NULL,
            stock_actual INTEGER NOT NULL,
            FOREIGN KEY (punto_venta_id) REFERENCES puntos_de_venta(id) ON DELETE CASCADE,
            FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE
        );
    """)

    conexion.commit()

    print("--- 2. Insertando Datos de Prueba ---")

    # 1. Insertar Países
    paises_data = [
        ("Colombia", "CO"),
        ("México", "MX"),
        ("España", "ES"),
        ("Estados Unidos", "US"),
        ("Argentina", "AR"),
        ("Japón", "JP")
    ]
    cursor.executemany("INSERT OR IGNORE INTO paises (nombre, codigo_iso) VALUES (?, ?);", paises_data)
    conexion.commit()

    # Mapear nombres de países a sus IDs generados
    cursor.execute("SELECT id, nombre FROM paises;")
    paises_dict = {nombre: id_ for id_, nombre in cursor.fetchall()}

    # 2. Insertar Monedas para cada país
    monedas_data = [
        (paises_dict["Colombia"], "Peso colombiano", "$", 0.00025),
        (paises_dict["México"], "Peso mexicano", "$", 0.058),
        (paises_dict["España"], "Euro", "€", 1.08),
        (paises_dict["Estados Unidos"], "Dólar estadounidense", "$", 1.0),
        (paises_dict["Argentina"], "Peso argentino", "$", 0.001),
        (paises_dict["Japón"], "Yen japonés", "¥", 0.0067)
    ]
    cursor.executemany("""
        INSERT OR IGNORE INTO monedas (pais_id, nombre_moneda, simbolo, tasa_cambio_usd) 
        VALUES (?, ?, ?, ?);
    """, monedas_data)

    # 3. Insertar Productos (id, nombre, precio, cantidad_producida, coste, utilidad)
    productos_data = [
        ("Tarjeta Gráfica RTX 5080", 1250.00, 800, 900.00, 350.00),
        ("Teclado Mecánico RGB Pro", 85.00, 3000, 40.00, 45.00),
        ("Microcontrolador ESP32 DevKit", 12.00, 15000, 4.50, 7.50),
        ("Kit Domótica Sensores IoT", 45.00, 5000, 18.00, 27.00),
        ("Fuente de Poder Modular 850W", 140.00, 1200, 80.00, 60.00)
    ]
    cursor.executemany("""
        INSERT INTO productos (nombre, precio, cantidad_producida, coste, utilidad) 
        VALUES (?, ?, ?, ?, ?);
    """, productos_data)
    conexion.commit()

    # 4. Insertar Puntos de Venta (Locales globales, destacando Bogotá - Fontibón)
    puntos_venta_data = [
        (paises_dict["Colombia"], "TechStore Bogotá Centro", "Colombia, Bogotá D.C., Santa Fe, Calle 19 # 7-45"),
        (paises_dict["Colombia"], "TechStore Fontibón Industrial", "Colombia, Bogotá D.C., Fontibón, Zona Franca, Bodega 12"),
        (paises_dict["México"], "CyberPlaza CDMX", "México, Ciudad de México, Cuauhtémoc, Av. Insurgentes Sur 123"),
        (paises_dict["España"], "Madrid Tech Hub", "España, Madrid, Chamberí, Calle de Fuencarral 105"),
        (paises_dict["Estados Unidos"], "Silicon West Store", "Estados Unidos, California, San Jose, 100 Tech Way"),
        (paises_dict["Argentina"], "Buenos Aires Hardware", "Argentina, Buenos Aires, Palermo, Av. Santa Fe 3400"),
        (paises_dict["Japón"], "Tokyo Akihabara Outlet", "Japón, Tokio, Chiyoda, Akihabara 4-2-1")
    ]
    cursor.executemany("""
        INSERT INTO puntos_de_venta (pais_id, nombre_local, localizacion_detallada) 
        VALUES (?, ?, ?);
    """, puntos_venta_data)
    conexion.commit()

    # 5. Distribuir inventario aleatorio a cada punto de venta para cada producto
    cursor.execute("SELECT id FROM puntos_de_venta;")
    puntos_ids = [row[0] for row in cursor.fetchall()]

    cursor.execute("SELECT id FROM productos;")
    productos_ids = [row[0] for row in cursor.fetchall()]

    inventario_data = []
    for punto_id in puntos_ids:
        for prod_id in productos_ids:
            stock_aleatorio = random.randint(15, 200)
            inventario_data.append((punto_id, prod_id, stock_aleatorio))

    cursor.executemany("""
        INSERT INTO inventario_puntos_de_venta (punto_venta_id, producto_id, stock_actual) 
        VALUES (?, ?, ?);
    """, inventario_data)
    conexion.commit()

    print("¡Base de datos creada y poblada con éxito!\n")

    # Consulta de verificación rápida (Ejemplo: Mostrar inventarios en Bogotá - Fontibón)
    print("--- Verificación: Inventario en el local de Fontibón ---")
    cursor.execute("""
        <query to show details>
    """)
    # Usaremos una consulta de lectura limpia:
    cursor.execute("""
        SELECT pv.nombre_local, p.nombre, inv.stock_actual, m.simbolo, p.precio
        FROM inventario_puntos_de_venta inv
        JOIN puntos_de_venta pv ON inv.punto_venta_id = pv.id
        JOIN productos p ON inv.producto_id = p.id
        JOIN paises pa ON pv.pais_id = pa.id
        JOIN monedas m ON pa.id = m.pais_id
        WHERE pv.nombre_local LIKE '%Fontibón%';
    """)
    
    for fila in cursor.fetchall():
        print(f"Local: {fila[0]} | Producto: {fila[1]} | Stock: {fila[2]} unidades | Precio: {fila[3]}{fila[4]}")

    conexion.close()

if __name__ == "__main__":
    inicializar_base_datos()