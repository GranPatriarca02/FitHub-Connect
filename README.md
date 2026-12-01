# FitHub Connect

Proyecto final del curso de Desarrollo de Aplicaciones Multiplataforma (DAM).

FitHub Connect es una plataforma orientada al fitness que conecta entrenadores con usuarios. Permite gestionar rutinas, contratar monitores y consultar disponibilidad horaria.

## Estructura del proyecto

```
FitHub-Connect/
├── backend/     # Servidor API (Kotlin + Ktor)
├── mobile/      # App movil (React Native + Expo)
├── setup.sh     # Script de configuracion para Linux
└── COMMANDS.md  # Guia de comandos del proyecto
```

## Requisitos

- Java JDK 21 o superior (o usar el JBR de Android Studio)
- Node.js 20.19.4 o superior
- Git

## Configuracion rapida

### Configuracion en Linux

Con Git, Java JDK 21+ y Node.js 20.19.4+ instalados, clona el repositorio y ejecuta el setup:

```bash
git clone https://github.com/GranPatriarca02/FitHub-Connect.git
cd FitHub-Connect
bash setup.sh
```

Se recomienda Node 22. Si usas `fnm`, ejecuta `fnm install && fnm use` desde la carpeta del proyecto para leer la versión de `.nvmrc`.

El script comprueba Java, Node.js y npm, crea los archivos `.env` desde sus ejemplos si no existen e instala las dependencias de la app movil.

Despues, edita `backend/.env` y configura tus credenciales de PostgreSQL/Supabase. No compartas ese archivo ni subas sus secretos al repositorio.

### Ejecucion manual

1. Copiar `backend/.env.example` a `backend/.env` y configurar las credenciales de Supabase.
2. Copiar `mobile/.env.example` a `mobile/.env`.
3. Para el backend: `cd backend && ./gradlew run`.
4. Para la app movil: `cd mobile && npm ci && npx expo start`.

## Como ejecutar

### Backend
```bash
cd backend
./gradlew run
```
El servidor arranca en http://localhost:8080. La primera vez crea las tablas en la base de datos automaticamente.

### App movil
```bash
cd mobile
npm ci
npx expo start
```
Escanear el QR con Expo Go en el movil o pulsar `w` para abrir en el navegador.

## Base de datos

PostgreSQL alojado en Supabase. Las tablas se generan solas al arrancar el backend.

Para mas detalles sobre comandos y endpoints consultar [COMMANDS.md](COMMANDS.md).