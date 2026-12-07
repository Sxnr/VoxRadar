import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { matchRoute, backTarget } from '../../src/app/router.js';

const routes = [{ path: '/inicio' }, { path: '/nombre/:id' }, { path: '/detalle/:id' }];

describe('matchRoute', () => {
  test('matches static routes', () => {
    assert.equal(matchRoute(routes, '#/inicio').route.path, '/inicio');
  });

  test('extracts and decodes params', () => {
    const match = matchRoute(routes, '#/nombre/p%202');
    assert.equal(match.route.path, '/nombre/:id');
    assert.deepEqual(match.params, { id: 'p 2' });
  });

  test('returns null for unknown or empty paths', () => {
    assert.equal(matchRoute(routes, '#/nada'), null);
    assert.equal(matchRoute(routes, ''), null);
    assert.equal(matchRoute(routes, '#/nombre'), null);
  });
});

describe('backTarget', () => {
  test('vuelve a la pantalla desde la que se entró', () => {
    assert.equal(backTarget('/inicio', { t: 30000, playing: false }, '/ajustes'), '/inicio');
    assert.equal(backTarget('/radar', { t: 0, playing: false }, '/ajustes'), '/radar');
  });

  test('sin origen conocido, usa el estado de la reunión', () => {
    assert.equal(backTarget(null, { t: 0, playing: false }, '/ajustes'), '/inicio');
    assert.equal(backTarget(null, { t: 5000, playing: false }, '/ajustes'), '/radar');
    assert.equal(backTarget(null, { t: 0, playing: true }, '/ajustes'), '/radar');
  });

  test('ignora un origen igual a la pantalla actual', () => {
    assert.equal(backTarget('/ajustes', { t: 0, playing: false }, '/ajustes'), '/inicio');
  });
});
