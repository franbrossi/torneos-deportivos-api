# Torneos Deportivos API

API REST desarrollada con Node.js y Express bajo una arquitectura en capas, pensada como base para una plataforma de gestión de **torneos deportivos**, inscripciones y roles de usuario.

## Temática elegida

Plataforma de **torneos deportivos** (fútbol, pádel, tenis, básquet, etc.) con gestión de competencias, categorías/disciplinas e inscripciones de participantes o equipos.

- **Roles proyectados:** `admin` (gestión general), `organizer` (club u organizador que administra torneos), `user` (jugador o participante que consulta e inscribe).
- **Entidades proyectadas:** `User`, `Event` (torneo), `Category` (disciplina/categoría) y `Registration` (inscripción al torneo).

En este proyecto se suma la autenticación completa con **JWT** almacenado en una cookie **HTTP Only** (`currentUser`), el middleware de autenticación, la ruta protegida `GET /api/sessions/current` y el cierre de sesión (`POST /api/sessions/logout`), manteniendo el registro seguro de la entrega anterior.

## Tecnologías

- Node.js (ESM)
- Express
- MongoDB Atlas / Mongoose
- bcrypt
- jsonwebtoken
- cookie-parser
- dotenv
- Git y GitHub
- Postman / Thunder Client

## Instalación

1. Clonar el repositorio público y entrar en la carpeta del proyecto:
   ```bash
   git clone [https://github.com/franbrossi/torneos-deportivos-api.git](https://github.com/franbrossi/torneos-deportivos-api.git)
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
TEST_MONGO_URL= 
JWT_SECRET=
JWT_EXPIRES_IN=1h
```

| Variable | Descripción |
| --- | --- |
| `PORT` | Puerto donde escucha el servidor HTTP (por defecto `8080`). |
| `NODE_ENV` | Entorno de ejecución (`development` / `production`). En `production` activa `secure: true` en la cookie. |
| `MONGO_URL` | URI de conexión a MongoDB Atlas. |
| `JWT_SECRET` | Clave secreta para firmar y verificar tokens JWT. |
| `JWT_EXPIRES_IN` | Tiempo de expiración del token JWT (ej. `1h`, `30m`). |

## Cómo ejecutar

- Modo desarrollo:
  ```bash
  npm run dev
  ```
- Modo producción:
  ```bash
  npm start
  ```

## Estructura del proyecto

```text
torneos-deportivos-api/
├── src/
│   ├── config/
│   │   ├── config.js                    # Variables de entorno centralizadas
│   │   ├── database.js                  # Conexión a MongoDB con Mongoose
│   │   └── passport.config.js           # Estrategias 'register', 'login' y 'current'
│   ├── controllers/
│   │   ├── events.controller.js
│   │   └── sessions.controller.js       # Respuestas HTTP, firma de JWT y manejo de cookies
│   ├── dao/
│   │   └── users.dao.js                 # Acceso a datos (findByEmail, findById, create)
│   ├── dto/
│   │   └── current-user.dto.js          # Proyección segura { id, email, role }
│   ├── middlewares/
│   │   ├── authorization.middleware.js  # Autorización por roles (req.user.role)
│   │   └── passport.middleware.js       # Wrapper passportCall con respuestas JSON
│   ├── models/
│   │   ├── Event.js
│   │   └── User.js
│   ├── repositories/
│   │   └── users.repository.js          # Capa repository sobre users.dao.js
│   ├── routes/
│   │   ├── events.router.js
│   │   ├── health.router.js             # Estado de la API ({ status: 'success' })
│   │   └── sessions.router.js           # Delega auth en passportCall(...)
│   ├── utils/
│   │   ├── hash.js                      # Helpers de bcrypt (createHash, isValidPassword)
│   │   └── jwt.js                       # Firma y verificación de JWT (HS256)
│   ├── app.js                           # Configuración de Express y passport.initialize()
│   └── server.js                        # Arranque del servidor y conexión a DB
├── test/
│   └── sessions.test.js                 # Pruebas de integración (supertest + node:test)
├── .env.example                         # Plantilla de variables de entorno
├── .gitignore
├── package-lock.json
├── package.json
└── README.md
```


Flujo de capas: `routes` → `middlewares/passport.middleware.js` (`passportCall` + `config/passport.config.js`) → `controllers` → `repositories` → `dao` → `models` (con `dto/current-user.dto.js` para proyectar `/current`).


## Estrategias de Passport.js

La lógica de autenticación está centralizada en `src/config/passport.config.js`, inicializada desde `src/app.js` con `initializePassport()` y `app.use(passport.initialize())`. Todas las rutas protegidas trabajan en modo *stateless* (`session: false`) a través de `src/middlewares/passport.middleware.js` (`passportCall`).

| Estrategia | Tipo | Responsabilidad |
| --- | --- | --- |
| `register` | `passport-local` | Valida campos, normaliza el email, verifica unicidad, hashea la contraseña con `bcrypt`, asigna `role: 'user'` y crea el usuario. |
| `login` | `passport-local` | Normaliza el email, busca el usuario, valida la contraseña con `bcrypt` y devuelve `"Credenciales inválidas"` si falla. El controlador genera el JWT y setea la cookie `currentUser`. |
| `current` | `passport-jwt` | Extrae el JWT desde la cookie HTTP Only `currentUser`, verifica la firma (`HS256`) y expiración, busca al usuario en MongoDB y lo deja en `req.user`. La respuesta se proyecta con `CurrentUserDTO` (`{ id, email, role }`). |

### Preparación para proveedores externos

Las estrategias se registran dentro de `registerStrategies()` en `src/config/passport.config.js`, por lo que sumar proveedores OAuth externos (como **GitHub** o **Google**) solo requiere agregar la estrategia allí y declarar sus variables de entorno (por ejemplo `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GITHUB_CALLBACK_URL`), sin tocar `src/app.js`.


## Rutas disponibles

| Método | Path | Acceso | Descripción |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Pública | Verifica el estado del servidor. |
| `GET` | `/api/events` | Pública | Lista de eventos/torneos (estructura inicial). |
| `GET` | `/api/sessions` | Pública | Verifica el estado del módulo de sesiones. |
| `POST` | `/api/sessions/register` | Pública | Registra un usuario con email normalizado, rol `user` y contraseña hasheada con `bcrypt`. |
| `POST` | `/api/sessions/login` | Pública | Valida credenciales, genera un JWT (`{ id, email, role }`) y lo guarda en la cookie HTTP Only `currentUser`. |
| `GET` | `/api/sessions/current` | Privada | Devuelve `{ id, email, role }` del usuario autenticado leyendo la cookie `currentUser`. |
| `POST` | `/api/sessions/logout` | Pública | Elimina la cookie `currentUser`. |

## Ejemplos de request y response

Base URL local: `http://localhost:8080`

### `GET /api/health`
Sin body. Response `200 OK`:
```json
{
  "status": "success",
  "message": "Servidor activo"
}
```

### `GET /api/events`
Sin body. Response `200 OK`:
```json
{
  "status": "success",
  "payload": []
}
```

### `GET /api/sessions`
Sin body. Response `200 OK`:
```json
{
  "status": "success",
  "message": "Módulo de sesiones activo"
}
```

### `POST /api/sessions/register`
Campos esperados: `first_name`, `last_name`, `email` (se normaliza con `trim` y `lowercase`), `password` (mínimo 6 caracteres). El campo `role` no puede manipularse desde el cliente: siempre se asigna `'user'`.

Request:
```json
{
  "first_name": "Ana",
  "last_name": "Pérez",
  "email": "Ana@Mail.com ",
  "password": "Secreta123"
}
```
Response `201 Created` (sin `password`):
```json
{
  "status": "success",
  "payload": {
    "id": "6b312a31bcab0bde8087092f",
    "first_name": "Ana",
    "last_name": "Pérez",
    "email": "ana@mail.com",
    "role": "user"
  }
}
```
Response `400 Bad Request` (campos faltantes, email inválido o contraseña corta):
```json
{
  "status": "error",
  "message": "Faltan campos obligatorios"
}
```
Response `409 Conflict` (email duplicado):
```json
{
  "status": "error",
  "message": "El email ya está registrado"
}
```

### `POST /api/sessions/login`
Request:
```json
{
  "email": "ana@mail.com",
  "password": "Secreta123"
}
```
Response `200 OK` (setea la cookie `currentUser` con `HttpOnly`, `SameSite=Lax`, `Max-Age=3600` y `Secure` solo en `production`):
```json
{
  "status": "success",
  "message": "Login correcto"
}
```
Response `400 Bad Request` (email o contraseña faltantes):
```json
{
  "status": "error",
  "message": "Email y contraseña son obligatorios"
}
```
Response `401 Unauthorized` (email inexistente o contraseña incorrecta — mensaje genérico):
```json
{
  "status": "error",
  "message": "Credenciales inválidas"
}
```

### `GET /api/sessions/current`
Requiere cookie `currentUser` válida (sin body).

Response `200 OK`:
```json
{
  "status": "success",
  "payload": {
    "id": "6b312a31bcab0bde8087092f",
    "email": "ana@mail.com",
    "role": "user"
  }
}
```
Response `401 Unauthorized` (sin cookie):
```json
{
  "status": "error",
  "message": "No autenticado"
}
```
Response `401 Unauthorized` (token inválido, alterado o expirado):
```json
{
  "status": "error",
  "message": "Token inválido o expirado"
}
```

### `POST /api/sessions/logout`
Sin body. Elimina la cookie `currentUser`.

Response `200 OK`:
```json
{
  "status": "success",
  "message": "Sesión cerrada"
}
```

## Flujo de pruebas recomendado

1. Registrar un usuario nuevo en `POST /api/sessions/register` (o usar uno ya existente en MongoDB Atlas).
2. Hacer `POST /api/sessions/login` y verificar la cookie `currentUser` (`HttpOnly`, `SameSite=Lax`) en la pestaña *Cookies* de Postman/Thunder Client.
3. Llamar a `GET /api/sessions/current` → `200 OK` con `{ id, email, role }`, sin `password`.
4. Llamar a `POST /api/sessions/logout` → `200 OK` `"Sesión cerrada"`.
5. Volver a llamar a `GET /api/sessions/current` → `401 Unauthorized` `"No autenticado"`.
6. Probar login con email inexistente y con contraseña incorrecta → ambos deben devolver `401` `"Credenciales inválidas"`.
7. Probar `/current` con token manipulado (alterando un carácter de la cookie `currentUser`) → `401` `"Token inválido o expirado"`.
8. Probar `/current` con token expirado (ej. `JWT_EXPIRES_IN=5s` temporal en `.env`, reiniciar, loguearse y esperar 6 segundos) → `401` `"Token inválido o expirado"`.


## Pruebas automatizadas

El proyecto incluye pruebas de integración en `test/sessions.test.js` usando `supertest` y el runner nativo `node:test`.

### Requisitos previos
- Tener configurada la variable `TEST_MONGO_URL` en `.env` apuntando a una base de datos exclusiva para testing (por ejemplo, `torneos_deportivos_test`). La suite se detiene si falta o si coincide con `MONGO_URL`, ya que limpia la colección de usuarios antes de cada prueba y al finalizar.
- Ejecutar con `NODE_ENV=development` (si está en `production`, la cookie se emite con `Secure` y `supertest` sobre HTTP no la reenvía).

### Ejecución

```bash
npm test
```

### Cobertura (9 pruebas)
- `GET /api/health` responde `200` con `{ status: 'success' }`.
- `POST /api/sessions/register` crea el usuario (`201`), normaliza el email, asigna `role: 'user'` y no devuelve `password`.
- `POST /api/sessions/register` responde `409` ante email duplicado.
- `POST /api/sessions/register` responde `400` si faltan campos obligatorios.
- `POST /api/sessions/login` válido responde `200` y envía la cookie `currentUser` con flag `HttpOnly`.
- `POST /api/sessions/login` responde `401` genérico ante email inexistente o contraseña incorrecta.
- `GET /api/sessions/current` devuelve `{ id, email, role }` con cookie válida y `401` luego de `POST /api/sessions/logout`.
- `GET /api/sessions/current` responde `401` sin cookie.
- `GET /api/sessions/current` responde `401` con token manipulado.

   
## Evidencias de pruebas

<img width="615" height="778" alt="image" src="https://github.com/user-attachments/assets/5317ff59-1834-4272-96b7-de74ef3032a4" />

<img width="760" height="752" alt="image" src="https://github.com/user-attachments/assets/04dce5dc-a3ae-478a-b1de-4fa0250b0326" />

<img width="763" height="709" alt="image" src="https://github.com/user-attachments/assets/868e721a-263e-4eb1-bd4a-63ac9ecc0104" />

<img width="713" height="778" alt="image" src="https://github.com/user-attachments/assets/c99d3439-ee9d-4644-b182-f797aed45aac" />

<img width="764" height="745" alt="image" src="https://github.com/user-attachments/assets/1e92d541-0eca-4572-b0a3-233e14a5faa0" />

<img width="762" height="738" alt="image" src="https://github.com/user-attachments/assets/fcb186d1-cd60-4e19-9cf3-910028aeeef9" />

