/**
 * ==============================================================================
 * KRONOS P-05 — MÓDULO DE LÓGICA PURA (timer.js)
 * Funciones matemáticas y máquina de estados desacopladas del DOM.
 * ==============================================================================
 */

// 1. CONSTANTES DE CONFIGURACION
export const CYCLES_BEFORE_LONG_BREAK = 4;
export const RING_RADIUS = 114;
export const RING_CIRCUMFERENCE = Number((2 * Math.PI * RING_RADIUS).toFixed(3)); // 716.283

export const MODES = Object.freeze({
    focus: Object.freeze({
        id: 'focus',
        label: 'SESION DE ENFOQUE',
        duration: 25 * 60, // 1500 segundos
    }),
    shortBreak: Object.freeze({
        id: 'shortBreak',
        label: 'DESCANSO CORTO',
        duration: 5 * 60, // 300 segundos
    }),
    longBreak: Object.freeze({
        id: 'longBreak',
        label: 'PAUSA LARGA',
        duration: 15 * 60 // 900 segundos
    }),
})

/**
 * Convierte un total de segundos al formato visual "MM:SS".
 * Ejemplo: 65 -> "01:05", 1500 -> "25:00"
 *
 * @param {number} totalSeconds
 * @returns {string}
 */

export function formatTime(totalSeconds) {
  if (typeof totalSeconds !== 'number' || Number.isNaN(totalSeconds) || totalSeconds <= 0) {
    return '00:00';
  }

  const safeSeconds = Math.floor(totalSeconds);
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function formatISODuration(totalSeconds) {
  if (typeof totalSeconds !== 'number' || Number.isNaN(totalSeconds) || totalSeconds <= 0) {
    return 'PT0M0S';
  }

  const safeSeconds = Math.floor(totalSeconds);
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;

  return `PT${minutes}M${seconds}S`;
}

/**
 * Calcula el stroke-dashoffset exacto del anillo SVG.
 * - Cuando remaining === total -> 0 (anillo 100% lleno).
 * - Cuando remaining === 0     -> circumference (anillo vacío).
 *
 * @param {number} remainingSeconds
 * @param {number} totalSeconds
 * @param {number} [circumference=RING_CIRCUMFERENCE]
 * @returns {number}
 */

export function calculateDashOffset(
    remainingSeconds,
    totalSeconds,
    circumference = RING_CIRCUMFERENCE
) {
    if(typeof totalSeconds !== 'number' || totalSeconds <= 0) {
        return circumference;
    }

    // Acotamos la fracción restante entre 0 y 1 para evitar desbordamientos visuales
    const ratio = Math.min(1, Math.max(0, remainingSeconds / totalSeconds));
    const elapsedFraction = 1 - ratio;

    return Number((elapsedFraction * circumference).toFixed(3));
}

/**
 * Máquina de estados: decide cuál es el siguiente modo al terminar un bloque.
 * - Tras un 'focus': si completó múltiplo de 4 -> 'longBreak', si no -> 'shortBreak'.
 * - Tras cualquier descanso -> vuelve a 'focus'.
 *
 * @param {'focus'|'shortBreak'|'longBreak'} currentMode
 * @param {number} completedPomodoros - Total ya incrementado tras finalizar el enfoque
 * @returns {'focus'|'shortBreak'|'longBreak'}
 */
export function getNextMode(currentMode, completedPomodoros) {
    if(currentMode === 'focus') {
        if (completedPomodoros > 0 && completedPomodoros % CYCLES_BEFORE_LONG_BREAK === 0) {
            return 'longBreak';
        }
        return 'shortBreak'
    }
    return 'focus'
}

/**
 * Devuelve en qué paso del ciclo de 4 sesiones estamos (1 a 4)
 * para iluminar los 4 puntos indicadores debajo de la esfera.
 *
 * @param {number} completedPomodoros
 * @returns {number} Entero del 1 al 4
 */
export function getCyclePosition(completedPomodoros) {
    if (typeof completedPomodoros !== 'number' || completedPomodoros < 0) {
        return 1;
    }
    return (Math.floor(completedPomodoros) % CYCLES_BEFORE_LONG_BREAK) + 1;
}
