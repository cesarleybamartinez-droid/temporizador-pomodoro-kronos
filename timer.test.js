import { describe, it, expect } from 'vitest';
import {
  MODES,
  RING_CIRCUMFERENCE,
  formatTime,
  formatISODuration,
  calculateDashOffset,
  getNextMode,
  getCyclePosition,
} from './timer.js';

describe('Suite de Pruebas Unitarias: KRONOS Temporizador Pomodoro', () => {

  describe('1. MODES (Configuración Inmutable)', () => {
    it('debe tener duraciones estándar de 25m, 5m y 15m en segundos', () => {
      expect(MODES.focus.duration).toBe(1500);
      expect(MODES.shortBreak.duration).toBe(300);
      expect(MODES.longBreak.duration).toBe(900);
      expect(MODES.longBreak.id).toBe('longBreak');
    });
  });

  describe('2. formatTime (Formateo MM:SS)', () => {
    it('debe formatear segundos a MM:SS con ceros a la izquierda', () => {
      expect(formatTime(1500)).toBe('25:00');
      expect(formatTime(65)).toBe('01:05');
      expect(formatTime(9)).toBe('00:09');
    });

    it('debe devolver 00:00 para cero, negativos o valores inválidos', () => {
      expect(formatTime(0)).toBe('00:00');
      expect(formatTime(-10)).toBe('00:00');
      expect(formatTime(NaN)).toBe('00:00');
      expect(formatTime('25')).toBe('00:00');
    });
  });

  describe('3. formatISODuration (Semántica <time datetime>)', () => {
    it('debe devolver formato ISO-8601 válido', () => {
      expect(formatISODuration(1500)).toBe('PT25M0S');
      expect(formatISODuration(65)).toBe('PT1M5S');
      expect(formatISODuration(0)).toBe('PT0M0S');
    });
  });

  describe('4. calculateDashOffset (Geometría del Anillo SVG)', () => {
    it('debe devolver 0 cuando el tiempo está completo (anillo lleno)', () => {
      expect(calculateDashOffset(1500, 1500)).toBe(0);
    });

    it('debe devolver la mitad de la circunferencia a mitad de sesión', () => {
      expect(calculateDashOffset(750, 1500)).toBe(Number((RING_CIRCUMFERENCE / 2).toFixed(3)));
    });

    it('debe devolver la circunferencia completa cuando llega a 0 (anillo vacío)', () => {
      expect(calculateDashOffset(0, 1500)).toBe(RING_CIRCUMFERENCE);
    });

    it('no debe desbordar si remaining supera total o es negativo', () => {
      expect(calculateDashOffset(2000, 1500)).toBe(0);
      expect(calculateDashOffset(-50, 1500)).toBe(RING_CIRCUMFERENCE);
    });
  });

  describe('5. getNextMode (Máquina de Estados de Ciclos)', () => {
    it('debe pasar de focus a shortBreak en las sesiones 1, 2 y 3', () => {
      expect(getNextMode('focus', 1)).toBe('shortBreak');
      expect(getNextMode('focus', 2)).toBe('shortBreak');
      expect(getNextMode('focus', 3)).toBe('shortBreak');
    });

    it('debe pasar de focus a longBreak al completar múltiplos de 4', () => {
      expect(getNextMode('focus', 4)).toBe('longBreak');
      expect(getNextMode('focus', 8)).toBe('longBreak');
    });

    it('debe volver siempre a focus después de cualquier descanso', () => {
      expect(getNextMode('shortBreak', 1)).toBe('focus');
      expect(getNextMode('longBreak', 4)).toBe('focus');
    });
  });

  describe('6. getCyclePosition (Indicador visual 1 a 4)', () => {
    it('debe rotar correctamente entre 1 y 4', () => {
      expect(getCyclePosition(0)).toBe(1);
      expect(getCyclePosition(1)).toBe(2);
      expect(getCyclePosition(2)).toBe(3);
      expect(getCyclePosition(3)).toBe(4);
      expect(getCyclePosition(4)).toBe(1);
    });
  });

});