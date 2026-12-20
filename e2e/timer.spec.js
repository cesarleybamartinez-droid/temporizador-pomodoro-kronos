import { test, expect } from '@playwright/test';

test.describe('Suite E2E: KRONOS Temporizador Pomodoro', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('1. debe iniciar en modo Enfoque con 25:00 y estado listo', async ({ page }) => {
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'focus');
    await expect(page.locator('#time-display')).toHaveText('25:00');
    await expect(page.locator('#timer-status')).toHaveText('LISTO PARA INICIAR');
    await expect(page.locator('#btn-toggle')).toHaveText('Iniciar');
  });

  test('2. debe iniciar, descontar tiempo, pausar y reiniciar correctamente', async ({ page }) => {
    const btnToggle = page.locator('#btn-toggle');
    const btnReset = page.locator('#btn-reset');
    const timeDisplay = page.locator('#time-display');

    await btnToggle.click();
    await expect(btnToggle).toHaveText('Pausar');
    await expect(page.locator('#timer-status')).toHaveText('EN MARCHA');

    // Esperamos 1.2s para comprobar que descuenta al menos 1 segundo
    await page.waitForTimeout(1200);
    await expect(timeDisplay).not.toHaveText('25:00');

    // Pausamos y comprobamos que el botón cambia a Reanudar
    await btnToggle.click();
    await expect(btnToggle).toHaveText('Reanudar');
    await expect(page.locator('#timer-status')).toHaveText('PAUSADO');

    // Reiniciamos y vuelve a 25:00
    await btnReset.click();
    await expect(timeDisplay).toHaveText('25:00');
    await expect(btnToggle).toHaveText('Iniciar');
  });

  test('3. debe cambiar de modo entre Enfoque, Descanso y Pausa Larga', async ({ page }) => {
    await page.locator('#tab-short').click();
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'shortBreak');
    await expect(page.locator('#time-display')).toHaveText('05:00');
    await expect(page.locator('#tab-short')).toHaveAttribute('aria-selected', 'true');

    await page.locator('#tab-long').click();
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'longBreak');
    await expect(page.locator('#time-display')).toHaveText('15:00');

    await page.locator('#tab-focus').click();
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'focus');
    await expect(page.locator('#time-display')).toHaveText('25:00');
  });

  test('4. debe saltar a la siguiente etapa con el botón Saltar', async ({ page }) => {
    await page.locator('#btn-skip').click();
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'shortBreak');
    await expect(page.locator('#time-display')).toHaveText('05:00');

    await page.locator('#btn-skip').click();
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'focus');
    await expect(page.locator('#time-display')).toHaveText('25:00');
  });

  test('5. debe alternar Modo Claro/Oscuro y silenciar/activar sonido', async ({ page }) => {
    const html = page.locator('html');
    const btnTheme = page.locator('#btn-theme');
    const btnSound = page.locator('#btn-sound');

    await btnTheme.click();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await btnTheme.click();
    await expect(html).not.toHaveAttribute('data-theme', 'dark');

    await expect(btnSound).toHaveAttribute('aria-pressed', 'true');
    await btnSound.click();
    await expect(btnSound).toHaveAttribute('aria-pressed', 'false');
  });

  test('6. debe responder a los atajos de teclado Espacio y R', async ({ page }) => {
    await page.keyboard.press('Space');
    await expect(page.locator('#btn-toggle')).toHaveText('Pausar');

    await page.keyboard.press('r');
    await expect(page.locator('#btn-toggle')).toHaveText('Iniciar');
    await expect(page.locator('#time-display')).toHaveText('25:00');
  });

  test('7. PWA: debe exponer un manifiesto instalable con íconos', async ({ page, request }) => {
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', 'manifest.json');

    const response = await request.get('/manifest.json');
    expect(response.ok()).toBeTruthy();
    const manifest = await response.json();
    expect(manifest.short_name).toBe('KRONOS');
    expect(manifest.display).toBe('standalone');
    expect(manifest.icons.some((icon) => icon.sizes === '512x512' && icon.purpose === 'maskable')).toBeTruthy();
  });

  test('8. PWA: debe abrir y funcionar completamente sin conexión a internet', async ({ page, context }) => {
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller) {
        await new Promise((resolve) => navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true }));
      }
    });

    await context.setOffline(true);
    await page.reload();

    await expect(page.locator('#time-display')).toHaveText('25:00');
    await page.locator('#tab-short').click();
    await expect(page.locator('#time-display')).toHaveText('05:00');
    await page.locator('#btn-toggle').click();
    await expect(page.locator('#btn-toggle')).toHaveText('Pausar');

    await context.setOffline(false);
  });

});