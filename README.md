# Torneos Deportivos API

API REST desarrollada con Node.js y Express bajo una arquitectura en capas, pensada como base para una plataforma de gestión de **torneos deportivos**, inscripciones y roles de usuario.

## Temática elegida

Plataforma de **torneos deportivos** (fútbol, pádel, tenis, básquet, etc.) con gestión de competencias, categorías/disciplinas e inscripciones de participantes o equipos.

- **Roles proyectados:** `admin` (gestión general), `organizer` (club u organizador que administra torneos), `user` (jugador o participante que consulta e inscribe).
- **Entidades proyectadas:** `User`, `Event` (torneo), `Category` (disciplina/categoría) y `Registration` (inscripción al torneo).

En esta Pre-entrega 1 se implementa la estructura base por capas, la configuración inicial de entorno y base de datos, los modelos mínimos (`User` y `Event`) y los endpoints iniciales de salud, eventos y sesiones.

## Tecnologías

- Node.js (ESM)
- Express
- MongoDB Atlas / Mongoose
- dotenv
- Git y GitHub
- Postman / Insomnia

## Instalación

1. Clonar el repositorio público desde GitHub y entrar en la carpeta del proyecto:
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
| `MONGO_URL` | URI de conexión a MongoDB Atlas. Si no está definida, el servidor inicia con aviso sin bloquear `/api/health`. |
| `JWT_SECRET` | Clave reservada para firma de tokens JWT en próximas entregas. |

## Cómo ejecutar

- Modo desarrollo:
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
│   ├── controllers/     # Manejo de request/response
│   ├── dao/             # Acceso a persistencia 
│   ├── middlewares/     # Validaciones, auth y errores 
│   ├── models/          # Schemas de Mongoose (User.js, Event.js)
│   ├── repositories/    # Abstracción de datos 
│   ├── routes/          # Definición de endpoints REST
│   ├── services/        # Lógica de negocio 
│   ├── utils/           # Utilidades compartidas 
│   ├── app.js           # Configuración de Express y montaje de rutas
│   └── server.js        # Inicialización del servidor y conexión DB
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Rutas disponibles

| Método | Ruta | Respuesta esperada | Estado actual |
| --- | --- | --- | --- |
| `GET` | `/api/health` | `200` `{ "status": "ok", "message": "Servidor activo" }` | Activo |
| `GET` | `/api/events` | `200` `{ "status": "success", "payload": [] }` | Estructura inicial |
| `GET` | `/api/sessions` | `200` Estado del módulo de sesiones | Estructura inicial |
| `POST` | `/api/sessions/register` | `501` Pendiente de implementación | Estructura inicial |
| `POST` | `/api/sessions/login` | `501` Pendiente de implementación | Estructura inicial |

## Próximas etapas

Autenticación con `bcrypt`, JWT en cookies, Passport, autorización por roles, CRUD completo de torneos (`Event`), `Category` y `Registration`, DTOs para ocultar datos sensibles, control de cupos y recuperación de contraseña con Nodemailer.
