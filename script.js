/**
 * ==============================================================================
 * KRONOS P-05 — CONTROLADOR DE INTERFAZ (script.js)
 * Conecta el motor puro (timer.js) con el DOM, Web Audio API y localStorage.
 * ==============================================================================
 */

import {
  MODES,
  RING_CIRCUMFERENCE,
  formatTime,
  formatISODuration,
  calculateDashOffset,
  getNextMode,
  getCyclePosition,
} from './timer.js';

// ==============================================================================
// 1. REFERENCIAS AL DOM
// ==============================================================================
const htmlEl = document.documentElement;
const themeMeta = document.querySelector('meta[name="theme-color"]');

const btnSound = document.getElementById('btn-sound');
const soundIcon = document.getElementById('sound-icon');
const btnTheme = document.getElementById('btn-theme');
const themeIcon = document.getElementById('theme-icon');

const modeTabs = document.querySelectorAll('.mode-tab');
const progressRing = document.getElementById('progress-ring');
const modeLabel = document.getElementById('mode-label');
const timeDisplay = document.getElementById('time-display');
const timerStatus = document.getElementById('timer-status');

const cycleDots = document.querySelectorAll('#cycle-dots .dot');
const cycleText = document.getElementById('cycle-text');

const btnReset = document.getElementById('btn-reset');
const btnToggle = document.getElementById('btn-toggle');
const btnSkip = document.getElementById('btn-skip');

const completedCountEl = document.getElementById('completed-count');
const focusMinutesEl = document.getElementById('focus-minutes');

// ==============================================================================
// 2. ESTADO CENTRALIZADO (Single Source of Truth)
// ==============================================================================
const state = {
  mode: 'focus',
  remainingSeconds: MODES.focus.duration,
  isRunning: false,
  intervalId: null,
  completedPomodoros: 0,
  soundEnabled: true,
};

// ==============================================================================
// 3. AUDIO SINTETIZADO (Web Audio API — 0 KB, 100% Offline)
// ==============================================================================
function playChime() {
  if (!state.soundEnabled) return;

  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const notes = [587.33, 880]; // Re5 -> La5 (campana suave)

    notes.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startTime = ctx.currentTime + index * 0.18;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.exponentialRampToValueAtTime(0.18, startTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.45);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.46);
    });
  } catch (error) {
    console.warn('Audio no disponible en este entorno:', error);
  }
}

// ==============================================================================
// 4. RENDERIZADO DE LA INTERFAZ (Refleja el estado en el DOM)
// ==============================================================================
function renderUI() {
  const currentMode = MODES[state.mode];
  const formatted = formatTime(state.remainingSeconds);

  // 1. Modo en <html> (cambia automáticamente Rojo / Verde / Azul en CSS)
  htmlEl.setAttribute('data-mode', state.mode);

  // 2. Lectura central y semántica <time>
  modeLabel.textContent = currentMode.label;
  timeDisplay.textContent = formatted;
  timeDisplay.setAttribute('datetime', formatISODuration(state.remainingSeconds));

  // 3. Anillo SVG de progreso
  const offset = calculateDashOffset(
    state.remainingSeconds,
    currentMode.duration,
    RING_CIRCUMFERENCE
  );
  progressRing.style.strokeDashoffset = String(offset);

  // 4. Botón Iniciar/Pausar y etiqueta de estado
  if (state.isRunning) {
    btnToggle.textContent = 'Pausar';
    btnToggle.setAttribute('aria-label', 'Pausar temporizador');
    timerStatus.textContent = 'EN MARCHA';
    document.title = `${formatted} — KRONOS`;
  } else {
    const isFresh = state.remainingSeconds === currentMode.duration;
    btnToggle.textContent = isFresh ? 'Iniciar' : 'Reanudar';
    btnToggle.setAttribute('aria-label', isFresh ? 'Iniciar temporizador' : 'Reanudar temporizador');
    timerStatus.textContent = isFresh ? 'LISTO PARA INICIAR' : 'PAUSADO';
    document.title = 'KRONOS — Temporizador Pomodoro de Precisión';
  }

  // 5. Pestañas de modo (ARIA)
  modeTabs.forEach((tab) => {
    const isActive = tab.dataset.mode === state.mode;
    tab.classList.toggle('is-active', isActive);
    tab.setAttribute('aria-selected', String(isActive));
  });

  // 6. Indicador visual de los 4 ciclos
  const currentStep = getCyclePosition(state.completedPomodoros);
  const completedInCycle = state.completedPomodoros % 4;
  cycleDots.forEach((dot) => {
    const step = Number(dot.dataset.step);
    dot.classList.toggle('is-completed', step <= completedInCycle);
    dot.classList.toggle('is-current', step === currentStep);
  });
  cycleText.textContent = `Ciclo ${currentStep} de 4`;

  // 7. Telemetría diaria
  completedCountEl.textContent = String(state.completedPomodoros);
  focusMinutesEl.textContent = `${state.completedPomodoros * 25} min`;
}

// ==============================================================================
// 5. CONTROL DEL TEMPORIZADOR (Iniciar, Pausar, Reiniciar, Cambiar Modo)
// ==============================================================================
function startTimer() {
  if (state.isRunning) return; // Evita crear intervalos duplicados

  state.isRunning = true;
  state.intervalId = setInterval(() => {
    if (state.remainingSeconds > 0) {
      state.remainingSeconds -= 1;
      renderUI();
    }

    if (state.remainingSeconds === 0) {
      handleCycleComplete();
    }
  }, 1000);

  renderUI();
}

function pauseTimer() {
  if (!state.isRunning) return;

  clearInterval(state.intervalId);
  state.intervalId = null;
  state.isRunning = false;
  renderUI();
}

function toggleTimer() {
  if (state.isRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
}

function resetTimer() {
  pauseTimer();
  state.remainingSeconds = MODES[state.mode].duration;
  renderUI();
}

function switchMode(newMode) {
  if (!MODES[newMode]) return;

  pauseTimer();
  state.mode = newMode;
  state.remainingSeconds = MODES[newMode].duration;
  renderUI();
}

function handleCycleComplete() {
  pauseTimer();
  playChime();

  if (state.mode === 'focus') {
    state.completedPomodoros += 1;
    saveDailyStats();
  }

  const nextMode = getNextMode(state.mode, state.completedPomodoros);
  switchMode(nextMode);
  timerStatus.textContent = 'BLOQUE COMPLETADO';
}

function skipStage() {
  pauseTimer();
  const nextMode = getNextMode(state.mode, state.completedPomodoros);
  switchMode(nextMode);
}

// ==============================================================================
// 6. PERSISTENCIA EN LOCALSTORAGE (Tema, Sonido y Estadísticas Diarias)
// ==============================================================================
function getTodayKey() {
  return new Date().toISOString().slice(0, 10); // Ej. "2026-12-19"
}

function saveDailyStats() {
  localStorage.setItem(
    'kronos-stats',
    JSON.stringify({
      date: getTodayKey(),
      completedPomodoros: state.completedPomodoros,
    })
  );
}

function loadDailyStats() {
  try {
    const raw = localStorage.getItem('kronos-stats');
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data.date === getTodayKey() && typeof data.completedPomodoros === 'number') {
      state.completedPomodoros = data.completedPomodoros;
    }
  } catch {
    state.completedPomodoros = 0;
  }
}

function applyTheme(theme) {
  if (theme === 'dark') {
    htmlEl.setAttribute('data-theme', 'dark');
    themeIcon.textContent = '\u2600\uFE0F';
    btnTheme.setAttribute('aria-label', 'Cambiar a modo aluminio claro');
    if (themeMeta) themeMeta.setAttribute('content', '#101113');
  } else {
    htmlEl.removeAttribute('data-theme');
    themeIcon.textContent = '\u{1F319}';
    btnTheme.setAttribute('aria-label', 'Cambiar a modo grafito oscuro');
    if (themeMeta) themeMeta.setAttribute('content', '#e4e3dc');
  }
  localStorage.setItem('kronos-theme', theme);
}

function applySound(enabled) {
  state.soundEnabled = enabled;
  btnSound.setAttribute('aria-pressed', String(enabled));
  btnSound.setAttribute('aria-label', enabled ? 'Desactivar alerta sonora' : 'Activar alerta sonora');
  btnSound.title = enabled ? 'Sonido activado' : 'Sonido silenciado';
  soundIcon.textContent = enabled ? '\u{1F50A}' : '\u{1F507}';
  localStorage.setItem('kronos-sound', String(enabled));
}

// ==============================================================================
// 7. EVENT LISTENERS Y ATAJOS DE TECLADO
// ==============================================================================
btnToggle.addEventListener('click', toggleTimer);
btnReset.addEventListener('click', resetTimer);
btnSkip.addEventListener('click', skipStage);

modeTabs.forEach((tab) => {
  tab.addEventListener('click', () => switchMode(tab.dataset.mode));
});

btnTheme.addEventListener('click', () => {
  const isDark = htmlEl.getAttribute('data-theme') === 'dark';
  applyTheme(isDark ? 'light' : 'dark');
});

btnSound.addEventListener('click', () => {
  applySound(!state.soundEnabled);
});

document.addEventListener('keydown', (event) => {
  // Ignoramos atajos si el foco está en un campo de texto o si se usan teclas modificadoras
  if (event.ctrlKey || event.metaKey || event.altKey) return;

  if (event.code === 'Space' && document.activeElement?.tagName !== 'BUTTON') {
    event.preventDefault();
    toggleTimer();
  } else if (event.key.toLowerCase() === 'r') {
    resetTimer();
  }
});

// ==============================================================================
// 8. INICIALIZACIÓN Y REGISTRO PWA
// ==============================================================================
loadDailyStats();
applyTheme(localStorage.getItem('kronos-theme') || 'light');
applySound(localStorage.getItem('kronos-sound') !== 'false');
renderUI();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((error) => {
      console.warn('No se pudo registrar el Service Worker:', error);
    });
  });
}