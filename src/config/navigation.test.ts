import test from 'node:test';
import assert from 'node:assert/strict';
import { COMPONENTS } from '../data/components';
import { buildRouteUrl, parseRouteLocation, readHistoryDepth } from './navigation';

const validIds = new Set<string>(COMPONENTS.map((c) => c.id));

test('buildRouteUrl produces canonical URLs for each view', () => {
  assert.equal(buildRouteUrl('home'), '/');
  assert.equal(buildRouteUrl('about'), '/about');
  assert.equal(buildRouteUrl('component', 'led-5mm'), '/?component=led-5mm');
  assert.equal(buildRouteUrl('component'), '/');
});

test('parseRouteLocation resolves home, about, valid component, and 404 routes', () => {
  assert.deepEqual(parseRouteLocation('/', '', validIds), {
    view: 'home',
    theme: undefined,
    explode: undefined,
  });

  assert.deepEqual(parseRouteLocation('/about', '?theme=light', validIds), {
    view: 'about',
    theme: 'light',
    explode: undefined,
  });

  assert.deepEqual(
    parseRouteLocation('/', '?component=led-5mm&theme=dark&explode=1.4', validIds),
    {
      view: 'component',
      componentId: 'led-5mm',
      theme: 'dark',
      explode: 1,
    }
  );

  assert.equal(parseRouteLocation('/', '?component=does-not-exist', validIds).view, 'not-found');
  assert.equal(parseRouteLocation('/random-path', '', validIds).view, 'not-found');
});

test('readHistoryDepth extracts valid non-negative depth safely', () => {
  assert.equal(readHistoryDepth({ inApp: true, depth: 3 }), 3);
  assert.equal(readHistoryDepth({ inApp: true, depth: -1 }), 0);
  assert.equal(readHistoryDepth(null), 0);
  assert.equal(readHistoryDepth('invalid'), 0);
});
