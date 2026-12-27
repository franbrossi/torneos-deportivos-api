# Torneos Deportivos API

API REST desarrollada con Node.js y Express bajo una arquitectura en capas, pensada como base para una plataforma de gestión de **torneos deportivos**, inscripciones y roles de usuario.

## Temática elegida

Plataforma de **torneos deportivos** (fútbol, pádel, tenis, básquet, etc.) con gestión de competencias, categorías/disciplinas e inscripciones de participantes o equipos.

- **Roles proyectados:** `admin` (gestión general), `organizer` (club u organizador que administra torneos), `user` (jugador o participante que consulta e inscribe).
- **Entidades proyectadas:** `User`, `Event` (torneo), `Category` (disciplina/categoría) y `Registration` (inscripción al torneo).

En esta Pre-entrega 2 se implementa el registro seguro de usuarios (`POST /api/sessions/register`) con validación de datos, normalización de email, control de duplicados, hash de contraseñas con `bcrypt` y persistencia en MongoDB respetando la arquitectura en capas.

## Tecnologías

- Node.js (ESM)
- Express
- MongoDB Atlas / Mongoose
- bcrypt
- dotenv
- Git y GitHub
- Postman / Insomnia

## Instalación

1. Clonar el repositorio público y entrar en la carpeta del proyecto:
   ```bash
   git clone https://github.com/franbrossi/torneos-deportivos-api.git
   cd torneos-deportivos-api
   ```
2. Instalar dependencias:
   ```bash
   npm install
   ```

## Configuración de variables de entorno

Crear un archivo `.env` en la raíz a partir de `.env.example`:

```env
PORT=8080
NODE_ENV=development
MONGO_URL=
JWT_SECRET=
```

| Variable | Descripción |
| --- | --- |
| `PORT` | Puerto donde escucha el servidor HTTP (por defecto `8080`). |
| `NODE_ENV` | Entorno de ejecución (`development` / `production`). |
| `MONGO_URL` | URI de conexión a MongoDB Atlas (obligatoria para persistir usuarios). |
| `JWT_SECRET` | Clave reservada para firma de tokens JWT en próximas entregas. |

## Cómo ejecutar

- Modo desarrollo (recarga automática en Node.js):
  ```bash
  npm run dev
  ```
- Modo producción:
  ```bash
  npm start
  ```

## Estructura de carpetas

```text
torneos-deportivos-api/
├── src/
│   ├── config/          # Configuración de entorno y conexión a MongoDB
│   ├── controllers/     # Manejo de request/response (events, sessions)
│   ├── dao/             # Acceso directo a Mongoose (users.dao.js)
│   ├── middlewares/     # Validaciones, auth y errores (etapas siguientes)
│   ├── models/          # Schemas de Mongoose (User.js, Event.js)
│   ├── repositories/    # Abstracción de persistencia (users.repository.js)
│   ├── routes/          # Definición de endpoints REST
│   ├── services/        # Lógica de negocio (sessions.service.js)
│   ├── utils/           # Utilidades compartidas (hash.js con bcrypt)
│   ├── app.js           # Configuración de Express y montaje de rutas
│   └── server.js        # Inicialización del servidor y conexión DB
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

Flujo de capas para registro: `routes` → `controllers` → `services` → `repositories` → `dao` → `models`.

## Rutas disponibles

| Método | Ruta | Descripción | Estado actual |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Verifica estado del servidor (`200`) | Activo |
| `GET` | `/api/events` | Lista de eventos/torneos (`200`, `payload: []`) | Estructura inicial |
| `GET` | `/api/sessions` | Estado del módulo de sesiones (`200`) | Activo |
| `POST` | `/api/sessions/register` | Registro seguro de usuarios (`201`, `400`, `409`) | Activo |
| `POST` | `/api/sessions/login` | Login (`501`) | Pendiente |

## Cómo probar `POST /api/sessions/register`

Enviar una petición `POST` a `http://localhost:8080/api/sessions/register` con header `Content-Type: application/json` desde Postman o Insomnia.

### Campos esperados en el body

| Campo | Tipo | Reglas |
| --- | --- | --- |
| `first_name` | `string` | Obligatorio, no vacío |
| `last_name` | `string` | Obligatorio, no vacío |
| `email` | `string` | Obligatorio, formato válido, único; se normaliza (`trim` + `lowercase`) |
| `password` | `string` | Obligatorio, mínimo 6 caracteres; se guarda hasheada con `bcrypt` (10 salt rounds) |

El campo `role` **no** puede enviarse ni manipularse desde el registro público: el backend asigna siempre `'user'`.

### Request de ejemplo

```json
{
  "first_name": "Ana",
  "last_name": "Pérez",
  "email": "Ana@Mail.com ",
  "password": "Secreta123"
}
```

### Respuestas esperadas

- **201 Created** (email normalizado y sin `password`):
  ```json
  {
    "status": "success",
    "payload": {
      "id": "665f2a...",
      "first_name": "Ana",
      "last_name": "Pérez",
      "email": "ana@mail.com",
      "role": "user"
    }
  }
  ```
- **400 Bad Request** (campos faltantes, email inválido o contraseña menor a 6 caracteres):
  ```json
  {
    "status": "error",
    "message": "Faltan campos obligatorios"
  }
  ```
- **409 Conflict** (email ya registrado):
  ```json
  {
    "status": "error",
    "message": "El email ya está registrado"
  }
  ```

### Casos de prueba recomendados

1. Registro exitoso con email con mayúsculas/espacios (`"Ana@Mail.com "`) y verificar que devuelva `201` con `"ana@mail.com"` y sin `password`.
2. Registro omitiendo un campo (ej. sin `password`) → `400`.
3. Registro con email inválido (ej. `"ana-mail.com"`) → `400`.
4. Registro con contraseña corta (ej. `"123"`) → `400`.
5. Registro duplicado usando el mismo email → `409`.
6. Intento de escalada enviando `"role": "admin"` en el body → debe guardarse igualmente con `"role": "user"`.
7. Verificar en MongoDB Atlas (*Browse Collections → torneos_deportivos → users*) que el campo `password` comience con `$2b$10$...`.

## Próximas etapas

Login con verificación de hash (`bcrypt`), generación de JWT en cookies, ruta `current`, Passport, autorización por roles (`admin`, `organizer`, `user`), CRUD completo de `Event`, `Category` y `Registration`, y DTOs.
