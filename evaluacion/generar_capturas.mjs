/**
 * Capturas de antes (tag v1) y después (rama actual) para el informe, y figuras de comparación.
 *
 * Uso (desde la raíz del repositorio, con la rama v2 activa):
 *   git worktree add ../voxradar-v1 v1
 *   node evaluacion/generar_capturas.mjs ../voxradar-v1
 *   python3 evaluacion/armar_figuras.py
 *
 * Las dos versiones se capturan en el mismo instante de la demo (segundo 14, reunión corriendo):
 * el reloj del navegador se congela con page.clock, así que nada avanza entre una captura y otra.
 */
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const V1_ROOT = resolve(process.argv[2] ?? '../voxradar-v1');
const OUT = resolve(ROOT, 'evaluacion/capturas');
const VIEWPORT = { width: 390, height: 844 };
const STATE = '?t=14#/radar';
const T0 = new Date('2026-12-09T15:00:00Z');

async function serve(root, port) {
  const { startServer } = await import(pathToFileURL(resolve(root, 'scripts/serve.js')).href);
  return startServer(port);
}

async function capture(browser, base, file, act) {
  const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 2, serviceWorkers: 'block', reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.clock.install({ time: T0 });
  await page.clock.pauseAt(new Date(T0.getTime() + 1000));
  await page.goto(base + STATE);
  await page.waitForSelector('.screen');
  await page.evaluate(() => document.fonts.ready);
  if (act) await act(page);
  await page.mouse.move(1, 1);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: resolve(OUT, file) });
  await context.close();
  console.log('  ', file);
}

const click = (name, exact = false) => (page) => page.getByRole('button', { name, exact }).click();

mkdirSync(OUT, { recursive: true });
const [s1, s2] = [await serve(V1_ROOT, 5301), await serve(ROOT, 5302)];
const browser = await chromium.launch();
const V1 = 'http://localhost:5301/';
const V2 = 'http://localhost:5302/';
try {
  // Versión 1: el radar en el mismo instante sirve de "antes" para M1, M2 y M3; M4 muestra el botón de turno.
  for (const file of ['m1_v1_radar.png', 'm2_v1_radar.png', 'm3_v1_radar.png', 'm4_v1_boton.png']) await capture(browser, V1, file);

  await capture(browser, V2, 'm1_v2_radar.png');
  await capture(browser, V2, 'm1_v2_ajustes.png', click('Ajustes', true));
  await capture(browser, V2, 'm2_v2_escuchando.png');
  await capture(browser, V2, 'm2_v2_en_pausa.png', click('Pausar demo'));
  await capture(browser, V2, 'm3_v2_boton.png');
  await capture(browser, V2, 'm3_v2_panel_abierto.png', click('Cómo funciona'));
  await capture(browser, V2, 'm4_v2_normal.png');
  await capture(browser, V2, 'm4_v2_activado.png', click('Quiero hablar'));
} finally {
  await browser.close();
  s1.close();
  s2.close();
}
