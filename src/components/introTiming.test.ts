import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INTRO_AUTO_EXIT_MS,
  INTRO_EXIT_TRANSITION_MS,
  INTRO_LOGO_ALT,
  beginIntroExit,
  finishIntroExit,
} from './introTiming';

test('intro timing matches 3–3.5s logo glow and sweep sequence', () => {
  assert.ok(INTRO_AUTO_EXIT_MS >= 3000 && INTRO_AUTO_EXIT_MS <= 3500);
  assert.ok(INTRO_EXIT_TRANSITION_MS >= 600 && INTRO_EXIT_TRANSITION_MS <= 1000);
  assert.equal(INTRO_LOGO_ALT, 'IEEE Education Society');
});

test('intro phase transitions cleanly without double-triggering', () => {
  assert.equal(beginIntroExit('playing'), 'exiting');
  assert.equal(beginIntroExit('exiting'), 'exiting');
  assert.equal(beginIntroExit('done'), 'done');

  assert.equal(finishIntroExit('playing'), 'playing');
  assert.equal(finishIntroExit('exiting'), 'done');
  assert.equal(finishIntroExit('done'), 'done');
});
