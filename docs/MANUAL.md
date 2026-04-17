# Nexus Canvas – Manual Técnico

> Aplicación web de gestión de tareas tipo Kanban. Stack: **Node.js + Express + SQLite** (backend) · **React + Vite + Tailwind CSS** (frontend).

---

## Tabla de Contenidos

1. [Descripción General](#1-descripción-general)
2. [Arquitectura del Proyecto](#2-arquitectura-del-proyecto)
3. [Requisitos Previos](#3-requisitos-previos)
4. [Instalación y Ejecución Local](#4-instalación-y-ejecución-local)
   - 4.1 [Backend](#41-backend)
   - 4.2 [Frontend](#42-frontend)
5. [Variables de Entorno](#5-variables-de-entorno)
6. [Estructura del Código Backend](#6-estructura-del-código-backend)
   - 6.1 [server.js](#61-serverjs)
   - 6.2 [database.js](#62-databasejs)
7. [Base de Datos SQLite](#7-base-de-datos-sqlite)
8. [Referencia de la API REST](#8-referencia-de-la-api-rest)
9. [Documentación Swagger/OpenAPI](#9-documentación-swaggeropenapi)
10. [Pruebas Manuales con curl](#10-pruebas-manuales-con-curl)
11. [Solución de Problemas Comunes](#11-solución-de-problemas-comunes)

---

## 1. Descripción General

**Nexus Canvas** es una aplicación Kanban de equipo que permite:
- Registrar **miembros del equipo** con nombre y rol.
- Crear, editar, mover y eliminar **tareas** distribuidas en tres columnas: *To Do*, *In Progress* y *Done*.
- Asignar tareas a miembros específicos del equipo.

El sistema está estructurado como monorepo con separación clara entre backend, frontend y documentación.

---

## 2. Arquitectura del Proyecto

```
tarea_multiagentes_sesion4/
├── backend/               ← API REST (Node.js + Express + SQLite)
│   ├── server.js          ← Punto de entrada; define todas las rutas HTTP
│   ├── database.js        ← Conexión SQLite y creación de tablas
│   ├── database.sqlite    ← Archivo de base de datos (generado automáticamente)
│   └── package.json       ← Dependencias del backend
│
├── frontend/              ← SPA (React + Vite + Tailwind CSS)
│   ├── src/               ← Componentes React y lógica de la app
│   ├── index.html         ← HTML raíz de Vite
│   └── package.json       ← Dependencias del frontend
│
└── docs/
    ├── openapi.yaml       ← Contrato oficial de la API (OpenAPI 3.0)
    └── MANUAL.md          ← Este archivo
```

**Diagrama de comunicación:**

```
[Navegador]
    │  HTTP (fetch/axios)
    ▼
[Frontend – localhost:5173]
    │  REST API calls → http://localhost:3001/api
    ▼
[Backend – localhost:3001]
    │  SQLite driver
    ▼
[database.sqlite]
```

---

## 3. Requisitos Previos

| Herramienta | Versión mínima | Verificar con |
|-------------|---------------|---------------|
| Node.js     | 18.x LTS      | `node -v`     |
| npm         | 9.x           | `npm -v`      |
| Git         | cualquiera    | `git --version` |

> **Nota Windows:** si usas PowerShell y obtienes errores de ejecución de scripts, ejecuta:
> ```powershell
> Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
> ```

---

## 4. Instalación y Ejecución Local

Clona (o accede a) el repositorio y sigue los pasos a continuación. **Deberás mantener dos terminales abiertas simultáneamente** (una para el backend y otra para el frontend).

### 4.1 Backend

```bash
# 1. Navegar al directorio del backend
cd backend

# 2. Instalar dependencias
npm install
# Instala: express ^4.18.2, cors ^2.8.5, sqlite3 ^5.1.7

# 3. Iniciar el servidor
npm start
# → "Connected to the SQLite database."
# → "Backend server running on http://localhost:3001"
```

El archivo `database.sqlite` se crea **automáticamente** en `backend/` la primera vez que arranca el servidor (si no existe). Las tablas `members` y `tasks` también se crean mediante `CREATE TABLE IF NOT EXISTS`.

**Verificar que el backend funciona:**
```bash
curl http://localhost:3001/api/tasks
# Esperado: [] (array vacío en primera ejecución)
```

### 4.2 Frontend

```bash
# 1. Navegar al directorio del frontend (en una NUEVA terminal)
cd frontend

# 2. Instalar dependencias
npm install

# 3. Iniciar el servidor de desarrollo Vite
npm run dev
# → "Local: http://localhost:5173/"
```

Abre el navegador en `http://localhost:5173` para ver la aplicación.

---

## 5. Variables de Entorno

El backend acepta la siguiente variable de entorno:

| Variable | Valor por defecto | Descripción |
|----------|-------------------|-------------|
| `PORT`   | `3001`            | Puerto en el que escucha el servidor Express |

Para cambiar el puerto sin modificar el código:

```bash
# Linux / macOS
PORT=4000 npm start

# Windows PowerShell
$env:PORT=4000; npm start

# Windows CMD
set PORT=4000 && npm start
```

> El frontend apunta a `http://localhost:3001` de forma fija. Si cambias el puerto del backend, deberás actualizar la URL base en el código del frontend.

---

## 6. Estructura del Código Backend

### 6.1 `server.js`

Archivo principal del backend. Realiza las siguientes acciones:

1. **Importa dependencias:** `express`, `cors` y el módulo `database.js`.
2. **Crea la app Express** y aplica middlewares:
   - `cors()` → permite peticiones cross-origin desde el frontend (`localhost:5173`).
   - `express.json()` → parsea los cuerpos de petición como JSON.
3. **Define 6 rutas REST** agrupadas en dos recursos:

| Método | Ruta              | Descripción                          |
|--------|-------------------|--------------------------------------|
| GET    | `/api/members`    | Listar todos los miembros            |
| POST   | `/api/members`    | Crear un miembro nuevo               |
| GET    | `/api/tasks`      | Listar todas las tareas              |
| POST   | `/api/tasks`      | Crear una tarea nueva                |
| PUT    | `/api/tasks/:id`  | Actualizar campos de una tarea       |
| DELETE | `/api/tasks/:id`  | Eliminar una tarea                   |

4. **Inicia el servidor** con `app.listen(PORT, ...)`.

**Lógica destacada — `PUT /api/tasks/:id`:**
El endpoint construye la query `UPDATE` de forma dinámica, incluyendo sólo los campos que estén presentes en el cuerpo de la petición. Esto permite actualizaciones parciales (patch-like) sin requerir todos los campos.

```js
// Sólo se actualizan los campos enviados
if (title !== undefined)       fields.push('title = ?')
if (description !== undefined) fields.push('description = ?')
if (status !== undefined)      fields.push('status = ?')
if (assigned_to !== undefined) fields.push('assigned_to = ?')
```

### 6.2 `database.js`

Gestiona la conexión con SQLite y la inicialización del esquema:

1. **Abre la base de datos** en `backend/database.sqlite` usando `sqlite3`.
2. **Activa foreign keys** con `PRAGMA foreign_keys = ON`.
3. **Crea las tablas** dentro de `db.serialize()` (garantiza ejecución secuencial):
   - `members (id, name, role)`
   - `tasks (id, title, description, status, assigned_to)`

---

## 7. Base de Datos SQLite

El esquema completo es el siguiente:

```sql
-- Miembros del equipo
CREATE TABLE IF NOT EXISTS members (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  name      TEXT    NOT NULL,
  role      TEXT
);

-- Tareas Kanban
CREATE TABLE IF NOT EXISTS tasks (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT    NOT NULL,
  description TEXT,
  status      TEXT    DEFAULT 'To Do'
                      CHECK( status IN ('To Do', 'In Progress', 'Done') ),
  assigned_to INTEGER,
  FOREIGN KEY (assigned_to) REFERENCES members(id)
);
```

**Puntos importantes:**
- `status` tiene un `CHECK` constraint; intentar insertar un valor fuera del enum devolverá un error SQLite.
- `assigned_to` es una **foreign key** hacia `members.id`. Las FK están activas (PRAGMA).
- El archivo `database.sqlite` es binario; se puede inspeccionar con [DB Browser for SQLite](https://sqlitebrowser.org/) (gratuito).

**Resetear la base de datos** (eliminar todos los datos y empezar de cero):
```bash
# Detener el servidor primero, luego:
del backend\database.sqlite     # Windows
rm backend/database.sqlite      # Linux/macOS
# Reiniciar el servidor → las tablas se recrean vacías
```

---

## 8. Referencia de la API REST

Base URL: `http://localhost:3001/api`

### Members

#### `GET /api/members`
Devuelve todos los miembros.

**Respuesta 200:**
```json
[
  { "id": 1, "name": "Ana García", "role": "Frontend Developer" }
]
```

#### `POST /api/members`
Crea un miembro. `name` es obligatorio.

**Body:**
```json
{ "name": "Carlos López", "role": "QA Engineer" }
```
**Respuesta 201:**
```json
{ "id": 2, "name": "Carlos López", "role": "QA Engineer" }
```
**Respuesta 400** (si falta `name`):
```json
{ "error": "Name is required" }
```

---

### Tasks

#### `GET /api/tasks`
Devuelve todas las tareas.

**Respuesta 200:**
```json
[
  {
    "id": 1,
    "title": "Diseñar pantalla de login",
    "description": "Incluir validación",
    "status": "In Progress",
    "assigned_to": 1
  }
]
```

#### `POST /api/tasks`
Crea una tarea. `title` es obligatorio. `status` por defecto es `"To Do"`.

**Body mínimo:**
```json
{ "title": "Revisar PRs" }
```
**Body completo:**
```json
{
  "title": "Implementar JWT",
  "description": "Tokens de 1h",
  "status": "In Progress",
  "assigned_to": 1
}
```
**Respuesta 201:** devuelve la tarea creada con su `id`.

#### `PUT /api/tasks/:id`
Actualiza **parcialmente** una tarea. Envía sólo los campos a cambiar.

**Ejemplo – mover a Done:**
```json
{ "status": "Done" }
```
**Respuesta 200:** devuelve la tarea completa actualizada.
**Respuesta 404:** `{ "error": "Task not found" }`
**Respuesta 400:** `{ "error": "No fields to update" }` (cuerpo vacío o sin campos válidos)

#### `DELETE /api/tasks/:id`
Elimina la tarea. Sin cuerpo en la petición ni en la respuesta.

**Respuesta 204:** éxito (sin contenido).
**Respuesta 404:** `{ "error": "Task not found" }`

---

## 9. Documentación Swagger/OpenAPI

El contrato completo de la API está en `docs/openapi.yaml` (OpenAPI 3.0.3).

### Visualizar con Swagger UI (recomendado)

**Opción A – Swagger UI en línea:**
1. Ve a [https://editor.swagger.io/](https://editor.swagger.io/)
2. Copia y pega el contenido de `docs/openapi.yaml`
3. La interfaz interactiva aparecerá en el panel derecho

**Opción B – Swagger UI local con npx:**
```bash
# Instalar y ejecutar Swagger UI como servidor local
npx --yes @stoplight/spectral-cli lint docs/openapi.yaml
```

**Opción C – Integrar Swagger UI en el backend:**

Instala las dependencias:
```bash
cd backend
npm install swagger-ui-express js-yaml
```

Agrega estas líneas en `server.js` antes de `app.listen(...)`:
```js
const swaggerUi = require('swagger-ui-express');
const yaml = require('js-yaml');
const fs = require('fs');
const path = require('path');

const swaggerDoc = yaml.load(
  fs.readFileSync(path.join(__dirname, '../docs/openapi.yaml'), 'utf8')
);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));
```

Reinicia el servidor y accede a: **`http://localhost:3001/api-docs`**

---

## 10. Pruebas Manuales con curl

Con el backend corriendo en el puerto 3001:

```bash
# ── Members ──────────────────────────────────────
# Crear un miembro
curl -X POST http://localhost:3001/api/members \
  -H "Content-Type: application/json" \
  -d '{"name": "Ana García", "role": "Frontend Dev"}'

# Listar miembros
curl http://localhost:3001/api/members

# ── Tasks ────────────────────────────────────────
# Crear tarea mínima
curl -X POST http://localhost:3001/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Revisar PRs"}'

# Crear tarea completa
curl -X POST http://localhost:3001/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Implementar JWT","description":"Tokens de 1h","status":"In Progress","assigned_to":1}'

# Listar tareas
curl http://localhost:3001/api/tasks

# Mover tarea al estado Done (actualización parcial)
curl -X PUT http://localhost:3001/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"status": "Done"}'

# Eliminar tarea
curl -X DELETE http://localhost:3001/api/tasks/1
```

> **Windows PowerShell:** reemplaza las comillas simples `'...'` por `'...'` o usa `-Body` con `@{}` en `Invoke-RestMethod`.

---

## 11. Solución de Problemas Comunes

| Síntoma | Causa probable | Solución |
|---------|---------------|----------|
| `Error: Cannot find module 'express'` | Dependencias no instaladas | Ejecutar `npm install` en `backend/` |
| `Error: EADDRINUSE :::3001` | Puerto 3001 ocupado | Cambiar puerto con `PORT=3002 npm start` |
| `SQLITE_CONSTRAINT: NOT NULL` | Falta campo obligatorio | Asegurarse de enviar `name` (members) o `title` (tasks) |
| `SQLITE_CONSTRAINT: FOREIGN KEY` | `assigned_to` apunta a un miembro inexistente | Crear el miembro primero; usar un `id` válido |
| El frontend no ve datos del backend | CORS o URL incorrecta | Verificar que el backend está en `localhost:3001` y `cors()` está activo |
| Cambios en BD no persisten | Se elimina `database.sqlite` en cada inicio | El archivo persiste automáticamente; no eliminarlo |
| `npm run dev` falla en frontend | Dependencias no instaladas | Ejecutar `npm install` en `frontend/` |
