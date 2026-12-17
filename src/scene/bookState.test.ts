import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOOKS_SPEC,
  CLOSING_DURATION_SEC,
  MAX_COVER_HINGE_RAD,
  OPENING_DURATION_SEC,
  advanceOpeningState,
  computeClosingTimeline,
  computeFocusedBookPose,
  computeOpeningTimeline,
  createInitialExperienceState,
  getActiveBooksSpec,
  handleShelfPointerClick,
  returnToShelf,
} from './bookState';

test('BOOKS_SPEC defines all five volumes from 2022 to 2026 with symmetric top shelf', () => {
  assert.deepEqual(
    BOOKS_SPEC.map((b) => b.year),
    ['2022', '2023', '2024', '2025', '2026']
  );
  const b2022 = BOOKS_SPEC.find((b) => b.year === '2022')!;
  const b2023 = BOOKS_SPEC.find((b) => b.year === '2023')!;
  assert.equal(b2022.shelfY, b2023.shelfY);
  assert.equal(b2022.x + b2023.x, 0);
  assert.ok(b2022.x < 0 && b2023.x > 0);
});

test('first click brings a valid book to focused state, second click opens it', () => {
  const initial = createInitialExperienceState();
  assert.equal(initial.mode, 'shelf');

  const missed = handleShelfPointerClick(initial, null);
  assert.equal(missed.mode, 'shelf');

  const removed2021 = handleShelfPointerClick(initial, '2021');
  assert.equal(removed2021.mode, 'shelf');

  const focused = handleShelfPointerClick(initial, '2022');
  assert.equal(focused.mode, 'focused');
  assert.equal(focused.selectedYear, '2022');

  const opening = handleShelfPointerClick(focused, '2022');
  assert.equal(opening.mode, 'opening');
  assert.equal(opening.selectedYear, '2022');
  assert.equal(opening.openElapsed, 0);
});

test('clicking outside a focused book returns to shelf', () => {
  const focused = handleShelfPointerClick(createInitialExperienceState(), '2024');
  assert.equal(focused.mode, 'focused');

  const returned = handleShelfPointerClick(focused, null);
  assert.equal(returned.mode, 'shelf');
  assert.equal(returned.selectedYear, null);

  const returnedOther = handleShelfPointerClick(focused, '2022');
  assert.equal(returnedOther.mode, 'shelf');
  assert.equal(returnedOther.selectedYear, null);
});

test('returnToShelf enters closing reverse transition from illuminated or opening', () => {
  const opening = handleShelfPointerClick(
    handleShelfPointerClick(createInitialExperienceState(), '2026'),
    '2026'
  );
  const illuminated = advanceOpeningState(opening, OPENING_DURATION_SEC);
  assert.equal(illuminated.mode, 'illuminated');

  const closing = returnToShelf(illuminated);
  assert.equal(closing.mode, 'closing');
  assert.equal(closing.selectedYear, '2026');

  const done = advanceOpeningState(closing, CLOSING_DURATION_SEC);
  assert.equal(done.mode, 'shelf');
  assert.equal(done.selectedYear, null);
});

test('advanceOpeningState progresses through opening to illuminated', () => {
  const opening = handleShelfPointerClick(
    handleShelfPointerClick(createInitialExperienceState(), '2023'),
    '2023'
  );
  const mid = advanceOpeningState(opening, 1.0);
  assert.equal(mid.mode, 'opening');
  assert.equal(mid.openElapsed, 1.0);

  const done = advanceOpeningState(mid, OPENING_DURATION_SEC);
  assert.equal(done.mode, 'illuminated');
  assert.equal(done.openElapsed, OPENING_DURATION_SEC);
});

test('computeOpeningTimeline hinges cover negative around left spine edge and ramps burst to full screen', () => {
  const t0 = computeOpeningTimeline(0);
  assert.equal(t0.coverOpenT, 0);
  assert.equal(t0.hingeAngleRad, 0);
  assert.equal(t0.screenFillT, 0);

  const tMid = computeOpeningTimeline(1.05);
  assert.equal(tMid.coverOpenT, 1);
  assert.equal(tMid.hingeAngleRad, MAX_COVER_HINGE_RAD);
  assert.ok(tMid.pageGlowT > 0.8);
  assert.ok(tMid.lightBurstT > 0.1);
  assert.equal(tMid.screenFillT, 0);

  const tEnd = computeOpeningTimeline(OPENING_DURATION_SEC);
  assert.equal(tEnd.lightBurstT, 1);
  assert.equal(tEnd.screenFillT, 1);
});

test('computeClosingTimeline smoothly reverses golden screen and cover hinge back to zero', () => {
  const c0 = computeClosingTimeline(0);
  assert.equal(c0.screenFillT, 1);
  assert.equal(c0.coverOpenT, 1);
  assert.equal(c0.hingeAngleRad, MAX_COVER_HINGE_RAD);

  const cEnd = computeClosingTimeline(CLOSING_DURATION_SEC);
  assert.equal(cEnd.screenFillT, 0);
  assert.equal(cEnd.coverOpenT, 0);
  assert.equal(cEnd.hingeAngleRad, 0);
});

test('computeFocusedBookPose centers book vertically and scales responsively for mobile', () => {
  const desktop = computeFocusedBookPose(16 / 9, 0);
  const mobile = computeFocusedBookPose(390 / 844, 0);
  assert.equal(desktop.rotY, 0);
  assert.equal(desktop.x, 0);
  assert.ok(mobile.scale < desktop.scale);

  const desktopOpen = computeFocusedBookPose(16 / 9, 1);
  assert.ok(desktopOpen.x > 0);
});

test('getActiveBooksSpec hides year books with zero events', () => {
  const filtered = getActiveBooksSpec({
    '2022': { events: [{}] },
    '2023': { events: [] },
    '2024': { events: [{}] },
    '2025': { events: [] },
    '2026': { events: [{}] },
  });
  assert.deepEqual(
    filtered.map((b) => b.year),
    ['2022', '2024', '2026']
  );
});
