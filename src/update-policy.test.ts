import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { MIN_AWAY_MS, routeNames, shouldApplyUpdate } from './update-policy';

describe('restarting into a downloaded update', () => {
  const home = ['__root', '(tabs)', 'index'];

  test('only with an update downloaded, after a while away, outside drills and mock tests', () => {
    assert.equal(shouldApplyUpdate(true, MIN_AWAY_MS, home), true);
    assert.equal(shouldApplyUpdate(true, 5 * 60 * 60 * 1000, [...home, 'subject/[id]']), true);
    assert.equal(shouldApplyUpdate(false, MIN_AWAY_MS, home), false, 'nothing downloaded');
    assert.equal(shouldApplyUpdate(true, MIN_AWAY_MS - 1, home), false, 'a quick look at another app');
    assert.equal(shouldApplyUpdate(true, MIN_AWAY_MS, [...home, 'drill']), false, 'a drill is open');
    assert.equal(shouldApplyUpdate(true, MIN_AWAY_MS, [...home, 'mock', 'prehlad/[subject]']), false, 'the formula sheet over a mock test');
  });

  test('route names are collected from nested navigators', () => {
    const state = {
      routes: [
        {
          name: '__root',
          state: {
            routes: [
              { name: '(tabs)', state: { routes: [{ name: 'index' }, { name: 'progress' }] } },
              { name: 'subject/[id]' },
              { name: 'drill' },
            ],
          },
        },
      ],
    };
    assert.deepEqual(routeNames(state), ['__root', '(tabs)', 'index', 'progress', 'subject/[id]', 'drill']);
    assert.deepEqual(routeNames(undefined), []);
  });
});
