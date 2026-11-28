import sqlite3

# 1. Conectar a la base de datos (si no existe, se crea automáticamente un archivo llamado 'mi_base.db')
conexion = sqlite3.connect("mi_base.db")
cursor = conexion.cursor()

# 2. Crear una tabla de ejemplo
cursor.execute(
    """
    CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL
    )
"""
)

# 3. Insertar un registro
try:
    cursor.execute(
        "INSERT INTO usuarios (nombre, email) VALUES (?, ?)",
        ("Ana Pérez", "ana@example.com"),
    )
    conexion.commit()  # Guardar cambios
    print("¡Usuario insertado con éxito!")
except sqlite3.IntegrityError:
    print("El usuario ya existe.")

# 4. Consultar datos
cursor.execute("SELECT * FROM usuarios")
usuarios = cursor.fetchall()
for u in usuarios:
    print(u)

# 5. Cerrar la conexión
conexion.close()