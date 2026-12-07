/**
 * Pruebas E2E de las mejoras de la versión 2 (hallazgos de la evaluación heurística).
 */
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { setup, teardown, openPage } from './helpers.js';

let env;
before(async () => {
  env = await setup();
});
after(async () => {
  await teardown(env);
});

const clockText = (page) => page.locator('.clock').textContent();

describe('M1 · Volver al inicio (PH1, heurística 3)', () => {
  test('el botón "Inicio" del radar lleva al inicio y pausa la demostración', async () => {
    const { page, context, errors } = await openPage(env.browser, '?velocidad=10');
    await page.getByRole('button', { name: 'Escuchar' }).click();
    await page.waitForFunction(() => !document.querySelector('.clock')?.textContent.startsWith('0:00'));
    await page.getByRole('button', { name: 'Inicio', exact: true }).click();
    await page.waitForURL(/#\/inicio$/);
    await page.getByRole('button', { name: 'Escuchar' }).click();
    await page.waitForURL(/#\/radar$/);
    const before = await clockText(page);
    await page.waitForFunction((b) => document.querySelector('.clock')?.textContent !== b, before);
    assert.equal(await page.getByRole('button', { name: 'Pausar demo' }).count(), 1);
    assert.deepEqual(errors, []);
    await context.close();
  });

  test('la demostración queda en pausa mientras se está en el inicio', async () => {
    const { page, context } = await openPage(env.browser, '?t=20&velocidad=10#/radar');
    await page.getByRole('button', { name: 'VoxRadar, ir al inicio' }).click();
    await page.waitForURL(/#\/inicio$/);
    await page.waitForTimeout(600);
    await page.evaluate(() => history.back());
    await page.waitForURL(/#\/radar$/);
    const before = await clockText(page);
    await page.waitForTimeout(600);
    assert.equal(await clockText(page), before);
    assert.equal(await page.getByRole('button', { name: 'Reanudar' }).count(), 1);
    await context.close();
  });

  test('"Volver" en Ajustes regresa a la pantalla de origen', async () => {
    const { page, context } = await openPage(env.browser, '?t=20&congelar=1#/inicio');
    await page.getByRole('button', { name: 'Ajustes (opcional)' }).click();
    await page.getByRole('button', { name: 'Volver' }).click();
    await page.waitForURL(/#\/inicio$/);

    await page.goto(page.url().replace('#/inicio', '#/radar'));
    await page.getByRole('button', { name: 'Ajustes', exact: true }).click();
    await page.waitForURL(/#\/ajustes$/);
    await page.getByRole('button', { name: 'Volver' }).click();
    await page.waitForURL(/#\/radar$/);
    await context.close();
  });
});

describe('M2 · Indicador de escucha (PH3, heurística 1)', () => {
  test('dice "Escuchando" y cambia a "En pausa" al pausar, con ícono y texto', async () => {
    const { page, context } = await openPage(env.browser, '?t=14#/radar');
    const status = page.locator('.listening');
    assert.equal(await status.getAttribute('role'), 'status');
    assert.equal((await status.textContent()).trim(), 'Escuchando');
    assert.equal(await status.locator('svg').count(), 1);
    await page.getByRole('button', { name: 'Pausar demo' }).click();
    assert.equal((await status.textContent()).trim(), 'En pausa');
    assert.equal(await status.getAttribute('data-state'), 'pausa');
    await page.getByRole('button', { name: 'Reanudar' }).click();
    assert.equal((await status.textContent()).trim(), 'Escuchando');
    await context.close();
  });

  test('no tapa el radar ni los controles a 360 px', async () => {
    const { page, context } = await openPage(env.browser, '?t=14&congelar=1#/radar', { width: 360, height: 780 });
    await page.waitForSelector('.listening');
    const overlaps = await page.evaluate(() => {
      const box = (el) => el.getBoundingClientRect();
      const a = box(document.querySelector('.listening'));
      const others = [...document.querySelectorAll('.radar-top button, .radar-stage')];
      return others.filter((el) => {
        const b = box(el);
        return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      }).length;
    });
    assert.equal(overlaps, 0);
    await context.close();
  });
});

describe('M3 · Ayuda "Cómo funciona" (PH2, heurística 10)', () => {
  const openHelp = async (page) => {
    await page.getByRole('button', { name: 'Cómo funciona' }).click();
    const dialog = page.getByRole('dialog', { name: 'Cómo funciona' });
    await dialog.waitFor();
    return dialog;
  };

  test('explica los 5 pasos y no pausa la demostración', async () => {
    const { page, context, errors } = await openPage(env.browser, '?t=14&velocidad=10#/radar');
    const dialog = await openHelp(page);
    const steps = await dialog.locator('li').allTextContents();
    assert.equal(steps.length, 5);
    assert.match(steps[0], /centro de la mesa/);
    assert.match(steps[1], /Escuchar/);
    assert.match(steps[2], /punto que crece/);
    assert.match(steps[3], /Turno libre/);
    assert.match(steps[4], /últimos 2 minutos/);
    assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Entendido');
    const before = await clockText(page);
    await page.waitForFunction((b) => document.querySelector('.clock')?.textContent !== b, before);
    assert.equal((await page.locator('.listening').textContent()).trim(), 'Escuchando');
    assert.deepEqual(errors, []);
    await context.close();
  });

  test('se cierra con "Entendido", con Escape y tocando fuera', async () => {
    const { page, context } = await openPage(env.browser, '?t=14&congelar=1#/radar', { width: 360, height: 780 });
    const helpBtn = page.getByRole('button', { name: 'Cómo funciona' });

    let dialog = await openHelp(page);
    await page.getByRole('button', { name: 'Entendido' }).click();
    await dialog.waitFor({ state: 'detached' });
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Cómo funciona');

    dialog = await openHelp(page);
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'detached' });

    dialog = await openHelp(page);
    await page.mouse.click(8, 8);
    await dialog.waitFor({ state: 'detached' });

    dialog = await openHelp(page);
    await dialog.locator('li').first().click();
    assert.equal(await dialog.count(), 1, 'tocar dentro del panel no lo cierra');
    assert.ok(await helpBtn.isVisible());
    await context.close();
  });
});
