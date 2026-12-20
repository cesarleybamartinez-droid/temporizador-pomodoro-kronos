# KRONOS P-05 — Temporizador Pomodoro de Precisión (PWA Offline)

Link de la App: https://cesarleybamartinez-droid.github.io/temporizador-pomodoro-kronos/

![Lighthouse](https://img.shields.io/badge/Lighthouse-100%2F100%2F100%2F100-brightgreen)
![Vitest](https://img.shields.io/badge/Vitest-12%2F12%20passed-success)
![Playwright E2E](https://img.shields.io/badge/Playwright_E2E-8%2F8%20passed-blue)
![PWA](https://img.shields.io/badge/PWA-Offline_First-b91c1c)

> Temporizador Pomodoro de precisión inspirado en la relojería industrial suiza (Dieter Rams / Braun), construido con **HTML5 Semántico**, **CSS3 Modular**, **Vanilla JavaScript (ES Modules)** y **Service Worker (PWA)** sin dependencias externas en producción.

---

## Características Principales

- **Esfera Circular SVG de Precisión:** 60 marcas de bisel y anillo de progreso dinámico calculado por circunferencia exacta (`2 * PI * 114 = 716.283`) con dígitos tabulares (`tabular-nums`).
- **Ciclos Pomodoro Automáticos:** Enfoque (`25m`), Descanso Corto (`5m`) y Pausa Larga (`15m` automática cada 4 sesiones) con indicador visual de ciclos y telemetría diaria en `localStorage`.
- **Control Seguro de Temporizador:** Protección estricta contra intervalos simultáneos (`setInterval` / `clearInterval`) y actualización en vivo del título de la pestaña.
- **Audio Sintetizado sin Archivos Externos:** Campana suave generada con **Web Audio API** (`0 KB`, 100% offline) con botón de silencio persistente.
- **Doble Eje de Temas y Modos:** Aluminio Claro / Grafito Mate combinables con acentos reactivos (Rojo Precisión, Verde Esmeralda y Azul Acero) y contraste verificado WCAG AA/AAA.
- **Atajos de Teclado:** `Espacio` para Iniciar/Pausar y `R` para Reiniciar.
- **PWA Instalable y 100% Offline:** Manifiesto Web (`standalone`), íconos PNG estándar y _maskable_, y Service Worker con caché _Cache First_ para la app y _Stale-While-Revalidate_ para fuentes.

---

## Certificación de Calidad (QA de 5 Niveles)

| Nivel                        | Herramienta                               | Resultado                                                                              |
| :--------------------------- | :---------------------------------------- | :------------------------------------------------------------------------------------- |
| **1. Pruebas Unitarias**     | Vitest (`timer.test.js`)                  | **12 / 12 aprobadas** (`10 ms`)                                                        |
| **2. Benchmark Algorítmico** | Node.js (`timer.bench.js`)                | **100,000 iteraciones en 34.21 ms** (`2,922,823 ciclos/seg`)                           |
| **3. Pruebas E2E + Offline** | Playwright Chromium (`e2e/timer.spec.js`) | **8 / 8 aprobadas** (`11.6 s`, incluye recarga real en modo avión)                     |
| **4. Carga Concurrente**     | Autocannon (`100` conexiones, `10s`)      | **1,316.6 req/s promedio** (picos `1,457 req/s`, latencia media `75.46 ms`, 0 errores) |
| **5. Auditoría Web**         | Google Lighthouse                         | **100 / 100 / 100 / 100** (Performance, Accessibility, Best Practices, SEO)            |

---

## Comandos de Ejecución

```bash
# Servidor local de desarrollo
npx http-server -p 8080 -c-1 .

# Pruebas unitarias (Vitest)
npm test

# Benchmark de rendimiento
npm run bench

# Pruebas End-to-End en Chromium (Playwright)
npm run test:e2e

# Prueba de carga HTTP concurrente (Autocannon)
npm run test:load
```

---

## Autor

Desarrollado por **Cesar Leyba Martinez** — Proyecto 05 de Formación en Frontend.
