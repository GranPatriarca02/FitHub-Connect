# FitHub-Connect - Guia de comandos

## Requisitos previos

| Herramienta | Version necesaria          | Descarga                                                                                       |
| ----------- | -------------------------- | ---------------------------------------------------------------------------------------------- |
| JDK         | 21 o superior              | https://adoptium.net/temurin/releases/?version=21 (o usar el JBR que viene con Android Studio) |
| Node.js     | 20.19.4 o superior          | https://nodejs.org                                                                             |
| npm         | Viene incluido con Node.js | -                                                                                              |
| Git         | Cualquier version          | https://git-scm.com                                                                            |

---

## Setup rapido en Linux

Requisitos: Git, Java JDK 21 o superior y Node.js 20.19.4 o superior (npm viene incluido).
Se recomienda Node 22; con `fnm`, actívalo con `fnm install && fnm use` desde la raíz del proyecto.

Clona el repositorio y ejecuta el setup:

```bash
git clone https://github.com/GranPatriarca02/FitHub-Connect.git
cd FitHub-Connect
bash setup.sh
```

El script comprueba las herramientas, crea `backend/.env` y `mobile/.env` desde sus ejemplos si no existen e instala las dependencias de la app. No sobrescribe archivos `.env` existentes.

Antes de arrancar, edita `backend/.env` con las credenciales reales de tu proyecto Supabase. Para probar pagos, configura las claves de prueba `STRIPE_SECRET_KEY` y `STRIPE_PUBLISHABLE_KEY`; `STRIPE_WEBHOOK_SECRET` solo hace falta si vas a probar webhooks. El correo no es necesario para desarrollar en local: sin un proveedor configurado, las cuentas nuevas quedan verificadas automaticamente.

---

## Backend (Kotlin + Ktor)

Los comandos del backend se ejecutan desde la carpeta `backend/`.

```bash
cd backend
```

| Comando                   | Para que sirve                                                                              |
| ------------------------- | ------------------------------------------------------------------------------------------- |
| `./gradlew run`           | Arranca el servidor en http://localhost:8080. La primera vez crea las tablas en Supabase.   |
| `./gradlew build -x test` | Compila el proyecto sin pasar los tests. Sirve para comprobar que no hay errores de codigo. |
| `./gradlew build`         | Compila y ejecuta los tests.                                                                |
| `./gradlew clean`         | Borra los archivos compilados de la carpeta build/.                                         |
| `./gradlew wrapper`       | Regenera el Gradle Wrapper si se pierde el gradle-wrapper.jar.                              |

### Endpoints de la API

| Metodo | Ruta                               | Descripcion                                                                                                             |
| ------ | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| GET    | `/`                                | Health check. Devuelve `FitHub Connect API v0.1`.                                                                       |
| GET    | `/monitors`                        | Lista todos los monitores con nombre, especialidad y tarifa.                                                            |
| GET    | `/monitors/{id}`                   | Devuelve el detalle de un monitor con su disponibilidad semanal.                                                        |
| GET    | `/availability/{monitorId}`        | Devuelve los horarios disponibles de un monitor.                                                                        |
| POST   | `/availability/{monitorId}/update` | Actualiza la disponibilidad de un monitor. Recibe un JSON con el dia, hora de inicio, hora de fin y si esta disponible. |
| GET    | `/subscriptions/check`             | Comprueba si el usuario esta suscrito a un monitor especifico.                                                         |
| POST   | `/subscriptions/intent`            | Inicia el proceso de pago para suscribirse a un monitor (Móvil).                                                        |
| POST   | `/create-subscription-session`     | Inicia el proceso de pago para suscribirse a un monitor (Web).                                                          |
| GET    | `/subscriptions/user/{userId}`     | Lista todas las suscripciones activas de un usuario.                                                                   |

Ejemplo de body para el POST de disponibilidad:

```json
{
  "dayOfWeek": "MONDAY",
  "startTime": "09:00",
  "endTime": "17:00",
  "isAvailable": true
}
```

Ejemplo de respuesta de GET `/monitors`:

```json
[
  {
    "id": 1,
    "name": "Carlos Garcia",
    "specialty": "Musculacion",
    "hourlyRate": 25.0
  }
]
```

Ejemplo de respuesta de GET `/monitors/1`:

```json
{
  "id": 1,
  "name": "Carlos Garcia",
  "specialty": "Musculacion",
  "hourlyRate": 25.0,
  "bio": "Entrenador personal con 5 anos de experiencia",
  "availability": [
    {
      "id": 1,
      "monitorId": 1,
      "dayOfWeek": "MONDAY",
      "startTime": "09:00",
      "endTime": "14:00",
      "isAvailable": true
    }
  ]
}
```

---

## Frontend movil (React Native + Expo)

Los comandos del frontend se ejecutan desde la carpeta `mobile/`.

```bash
cd mobile
```

| Comando                    | Para que sirve                                                                          |
| -------------------------- | --------------------------------------------------------------------------------------- |
| `npm ci`                   | Instala las dependencias exactamente como aparecen en `package-lock.json`.             |
| `npm start`                | Arranca el servidor de desarrollo apuntando al backend local (`.env`).                 |
| `npx expo start --android` | Abre directamente en el emulador de Android.                                            |
| `npx expo start --ios`     | Abre en el simulador de iOS (solo funciona en Mac).                                     |
| `npx expo start --web`     | Abre en el navegador.                                                                   |

### Diferencia entre npm y npx

- **`npm` (Node Package Manager)**: Sirve para instalar y gestionar dependencias. En este proyecto, `npm ci` instala las versiones de `package-lock.json`. Tambien permite lanzar scripts del `package.json` (ejemplo: `npm start`).
- **`npx` (Node Package Execute)**: Sirve para **ejecutar** herramientas que forman parte de tus dependencias directas o bajarlas al vuelo. Por ejemplo, `npx expo` garantiza que estas ejecutando la herramienta de Expo que este proyecto especifico necesita, sin instalar versiones globales en tu PC.

### Desarrollo local

Expo lee automaticamente la variable con prefijo `EXPO_PUBLIC_`.

- `mobile/.env` apunta por defecto a `http://localhost:8080`.

Arranca el backend y el frontend en terminales separados:

1. En `backend/`, ejecuta `./gradlew run`.
2. En `mobile/`, ejecuta `npm start`.

En navegador usa `localhost`. En el emulador Android usa `http://10.0.2.2:8080`; en un movil fisico usa la IP de tu PC en el WiFi (ej.: `http://192.168.1.56:8080`). Cambia `EXPO_PUBLIC_API_URL` en `mobile/.env` segun donde ejecutes la app. Para `FRONTEND_URL`, usa `http://localhost:8081` en navegador o la IP local del PC en el movil. Las dos URLs son locales: backend en el puerto `8080`, Expo en `8081`.

---

## Base de datos (Supabase)

La base de datos es un PostgreSQL alojado en Supabase.

- Host: `aws-1-eu-west-3.pooler.supabase.com`
- Puerto: `5432`
- Base de datos: `postgres`
- Usuario: `postgres.faorfurslbzfgbbxmbrt`

Las tablas se generan solas cuando se arranca el backend la primera vez:

- `users` - Usuarios del sistema (clientes y entrenadores).
- `monitors` - Datos del entrenador (especialidad, tarifa por hora, biografia).
- `routines` - Rutinas de entrenamiento vinculadas a un entrenador.
- `availabilities` - Franjas horarias disponibles de cada entrenador por dia de la semana.

---

## Estructura del proyecto

```
FitHub-Connect/
├── backend/                    # Servidor API (Kotlin + Ktor)
│   ├── src/main/kotlin/com/example/
│   │   ├── db/                 # Conexion a base de datos
│   │   ├── models/             # Modelos de datos (User, Monitor, etc.)
│   │   ├── models/dto/         # DTOs (AvailabilityDto, MonitorDto)
│   │   ├── routes/             # Endpoints (AvailabilityRoutes, MonitorRoutes)
│   │   ├── Application.kt     # Punto de entrada del servidor
│   │   ├── Routing.kt         # Rutas generales + CORS
│   │   └── Serialization.kt   # Configuracion JSON
│   ├── .env                    # Variables de entorno (NO se sube a Git)
│   ├── .env.example            # Plantilla de variables de entorno
│   └── build.gradle.kts        # Dependencias del backend
├── mobile/                     # App movil (React Native + Expo)
│   ├── src/
│   │   ├── api.js              # Modulo centralizado de llamadas HTTP
│   │   └── screens/            # Pantallas (Login, Home, MonitorList, MonitorDetail)
│   ├── .env                    # Variables de entorno local
│   ├── .env.example            # Plantilla con URL del backend local
│   └── package.json            # Dependencias y scripts
├── setup.sh                    # Setup para Linux
├── COMMANDS.md                 # Esta guia
└── .gitignore                  # Archivos ignorados por Git
```

---

## Stripe en local

El webhook es el aviso que Stripe envía al backend cuando se completa un pago. Para desarrollo local no se configura una URL pública: Stripe CLI crea un túnel temporal hasta tu backend.

1. Instala el [Stripe CLI](https://stripe.com/docs/stripe-cli) y autentícate una vez:

  ```bash
  stripe login
  ```

2. Arranca el backend con `./gradlew run`.
3. En otra terminal, inicia el reenvío local:

```bash
stripe listen --events payment_intent.succeeded,checkout.session.completed --forward-to localhost:8080/bookings/webhook
```

4. El CLI mostrará un secreto de firma que empieza por `whsec_`. Cópialo en `STRIPE_WEBHOOK_SECRET` de `backend/.env` y reinicia el backend.

Mantén `stripe listen` abierto mientras pruebas pagos. Este secreto es distinto de `STRIPE_SECRET_KEY` y solo sirve para el listener local; no lo compartas ni lo pongas en la app móvil. Usa claves de prueba de Stripe.

---

## Enlaces Profundos (Deep Linking)

La App esta configurada para responder al esquema `fithub://`. Esto se usa para volver desde el navegador tras un pago:

- **URL de retorno**: `fithub://home`
- **Configuracion**: Se encuentra en `mobile/app.json` bajo la propiedad `"scheme": "fithub"`.
