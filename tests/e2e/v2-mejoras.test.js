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
    assert.match(steps[2], /desde dónde habla cada persona.*punto que crece/);
    assert.match(steps[3], /Quiero hablar.*pausa para intervenir/);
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

describe('M4 · "Quiero hablar" más visible (H15)', () => {
  test('dice "Quiero hablar" con ícono, cambia a "Te aviso en la pausa" y avisa en la pausa', async () => {
    const { page, context } = await openPage(env.browser, '?t=48&velocidad=4#/radar');
    const button = page.getByRole('button', { name: 'Quiero hablar' });
    assert.equal(await button.locator('svg').count(), 1);
    assert.equal(await button.getAttribute('aria-pressed'), 'false');
    await button.click();
    const armed = page.getByRole('button', { name: 'Te aviso en la pausa' });
    assert.equal(await armed.getAttribute('aria-pressed'), 'true');
    const dialog = page.getByRole('alertdialog', { name: 'Turno libre' });
    await dialog.waitFor({ timeout: 8000 });
    await page.getByRole('button', { name: 'Entendido' }).click();
    await dialog.waitFor({ state: 'detached' });
    assert.equal(await page.getByRole('button', { name: 'Quiero hablar' }).getAttribute('aria-pressed'), 'false');
    await context.close();
  });

  test('tiene más contraste que los demás botones de la barra', async () => {
    const { page, context } = await openPage(env.browser, '?t=14&congelar=1#/radar');
    const lum = (c) => {
      const [r, g, b] = c.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number).map((v) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const ratio = (a, b) => {
      const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
      return (x + 0.05) / (y + 0.05);
    };
    const colors = await page.evaluate(() => {
      const page = getComputedStyle(document.body).backgroundColor;
      const bg = (sel) => getComputedStyle(document.querySelector(sel)).backgroundColor;
      return { page, want: bg('.btn-want'), others: ['.btn-playback', '.btn-home', '.btn-settings'].map(bg) };
    });
    const visible = (c) => (c.startsWith('rgba') && c.endsWith(', 0)') ? colors.page : c);
    const wantRatio = ratio(visible(colors.want), colors.page);
    assert.ok(wantRatio >= 4.5, `contraste del botón contra la página: ${wantRatio.toFixed(1)}`);
    for (const other of colors.others) assert.ok(wantRatio > ratio(visible(other), colors.page));
    await context.close();
  });
});
