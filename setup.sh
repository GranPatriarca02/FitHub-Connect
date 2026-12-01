#!/usr/bin/env bash
set -euo pipefail

project_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

for tool in java node npm; do
    if ! command -v "$tool" >/dev/null 2>&1; then
        printf 'ERROR: No se encontro %s. Instala Java JDK 21+, Node.js 20.19.4+ y npm.\n' "$tool" >&2
        exit 1
    fi
done

required_node_version="20.19.4"
node_version="$(node --version | sed 's/^v//')"
lowest_node_version="$(printf '%s\n%s\n' "$required_node_version" "$node_version" | sort -V | head -n1)"
if [[ "$lowest_node_version" != "$required_node_version" ]]; then
    printf 'ERROR: Node.js %s o superior es necesario; tienes %s.\n' "$required_node_version" "$node_version" >&2
    exit 1
fi

printf 'Java: '
java -version 2>&1 | sed -n '1p'
printf 'Node.js: v%s\n' "$node_version"
printf 'npm: %s\n' "$(npm --version)"

if [[ ! -f "$project_dir/backend/.env" ]]; then
    cp "$project_dir/backend/.env.example" "$project_dir/backend/.env"
    printf 'Creado backend/.env desde backend/.env.example\n'
fi

if [[ ! -f "$project_dir/mobile/.env" ]]; then
    cp "$project_dir/mobile/.env.example" "$project_dir/mobile/.env"
    printf 'Creado mobile/.env desde mobile/.env.example\n'
fi

printf '\nInstalando dependencias de la app movil...\n'
(cd "$project_dir/mobile" && npm ci)

printf '\nSetup completado. Revisa backend/.env y configura tus credenciales.\n'
printf 'Arranca el backend con: (cd backend && ./gradlew run)\n'
printf 'Arranca la app con:     (cd mobile && npm start)\n'