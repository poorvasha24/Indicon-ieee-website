import test from 'node:test';
import assert from 'node:assert/strict';
import { ARCHIVE_DATA } from './archives';
import {
  CAROUSEL_AUTOPLAY_INTERVAL_SEC,
  resolveEventCarouselItems,
} from './carouselArchive';

test('CAROUSEL_AUTOPLAY_INTERVAL_SEC is set to 3 seconds (3000ms)', () => {
  assert.equal(CAROUSEL_AUTOPLAY_INTERVAL_SEC, 3);
});

test('ARCHIVE_DATA contains all 5 years (2022-2026) and exact event counts', () => {
  assert.deepEqual(Object.keys(ARCHIVE_DATA).sort(), [
    '2022',
    '2023',
    '2024',
    '2025',
    '2026',
  ]);
  assert.equal(ARCHIVE_DATA['2022'].events.length, 7);
  assert.equal(ARCHIVE_DATA['2023'].events.length, 10);
  assert.equal(ARCHIVE_DATA['2024'].events.length, 3);
  assert.equal(ARCHIVE_DATA['2025'].events.length, 1);
  assert.equal(ARCHIVE_DATA['2026'].events.length, 4);

  for (const yearArchive of Object.values(ARCHIVE_DATA)) {
    for (const evt of yearArchive.events) {
      assert.ok(evt.overviewSegments.length > 0, `Missing overviewSegments on ${evt.id}`);
      assert.ok(evt.overviewBullets.length >= 2, `Missing overviewBullets on ${evt.id}`);
      assert.ok(evt.highlightChips.length >= 2, `Missing highlightChips on ${evt.id}`);
      assert.ok(evt.dateBadge.length > 0, `Missing dateBadge on ${evt.id}`);
      assert.ok(evt.speakerBadge.length > 0, `Missing speakerBadge on ${evt.id}`);
    }
  }

  const eduverse = ARCHIVE_DATA['2026'].events[1];
  assert.equal(eduverse.subEvents?.length, 7);
  for (const subName of [
    'ProtoBoot',
    'KryptoWar',
    'Pitch Sprint',
    'Tight Corner + Pick Your Poison',
    'ElevateU',
    'HireQuest',
    'EduTech Trivia',
  ]) {
    assert.ok(
      eduverse.subEvents?.some((s) => s.name === subName),
      `Missing ${subName} in EDUVERSE subEvents`
    );
    assert.equal(
      eduverse.description.includes(subName),
      false,
      `Redundant sub-event ${subName} should not clutter overview paragraph`
    );
  }
});

test('resolveEventCarouselItems returns real photos when configured and curated archival plates otherwise', () => {
  const evt = ARCHIVE_DATA['2026'].events[0];
  const fallback = resolveEventCarouselItems(evt);
  assert.equal(fallback.length, 6);
  for (const item of fallback) {
    assert.ok(item.src.startsWith('data:image/svg+xml'));
    assert.ok(item.title.length > 0);
    assert.ok(item.subtitle.length > 0);
  }

  const eduverseItems = resolveEventCarouselItems(ARCHIVE_DATA['2026'].events[1]);
  assert.equal(eduverseItems.length, 7);
  assert.equal(eduverseItems[0].title, 'ProtoBoot');
  assert.equal(eduverseItems[6].title, 'EduTech Trivia');

  const inauguration = ARCHIVE_DATA['2022'].events[0];
  assert.equal(inauguration.photos.length, 5);
  const inaugurationItems = resolveEventCarouselItems(inauguration);
  assert.equal(inaugurationItems.length, 5);
  for (const item of inaugurationItems) {
    assert.ok(item.src.startsWith('/photos/2022-inauguration/'));
    assert.equal(item.fit, 'contain');
    assert.ok(item.title.length > 0);
    assert.ok(item.subtitle.length > 0);
  }

  const withPhotos = resolveEventCarouselItems({
    ...evt,
    photoCaptions: undefined,
    photos: ['/img/1.jpg', '/img/2.jpg', '/img/3.jpg'],
  });
  assert.equal(withPhotos.length, 3);
  assert.equal(withPhotos[0].src, '/img/1.jpg');
  assert.match(withPhotos[0].title, /Photo 1/);
});

test('all generated archival plate SVG data URLs across 2022-2026 are valid well-formed XML', () => {
  for (const yearArchive of Object.values(ARCHIVE_DATA)) {
    for (const evt of yearArchive.events) {
      const items = resolveEventCarouselItems(evt);
      if (evt.photos.length > 0) {
        assert.equal(items.length, evt.photos.length);
        continue;
      }
      for (const item of items) {
        const svg = decodeURIComponent(
          item.src.replace('data:image/svg+xml;utf8,', '')
        );
        assert.ok(svg.startsWith('<svg '), `Missing <svg opening in ${evt.id}`);
        assert.ok(svg.endsWith('</svg>'), `Missing </svg> closing in ${evt.id}`);
        const withoutEntities = svg.replace(/&(amp|lt|gt|quot|apos);/g, '');
        assert.equal(
          withoutEntities.includes('&'),
          false,
          `Unescaped ampersand found in ${evt.id}: ${item.title}`
        );
      }
    }
  }
});
