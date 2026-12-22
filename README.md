# CENTRAL RADIO CAT Desktop 1.2

Aplicación Electron que abre `https://radiocat.patitogamerp2-0.workers.dev` y añade atajos globales PTT configurables.

## Compilar con GitHub Actions
1. Sube el contenido de esta carpeta al repositorio GitHub, en la rama `main`.
2. Abre la pestaña **Actions** y permite los workflows si GitHub lo solicita.
3. Espera a que termine el workflow **Build CENTRAL RADIO CAT**.
4. Descarga los artefactos `central-radio-cat-macOS` y `central-radio-cat-Windows` desde el resultado de la ejecución.

## Compilar localmente
Requiere Node.js 22 LTS.
- `npm install`
- `npm start`
- macOS Apple Silicon: `npm run build:mac`
- Windows x64: `npm run build:win`

En macOS, autoriza la aplicación en Privacidad y seguridad > Accesibilidad / Monitorización de entrada si el sistema lo solicita.

## Importante
El proyecto fuente no equivale a instaladores compilados. El workflow de GitHub genera artefactos para cada sistema operativo. La captura global de teclas depende de los permisos del sistema. El puente de PTT invoca `window.ptt(on, source)` en la web; la integración debe probarse con las cuentas y salas reales.
