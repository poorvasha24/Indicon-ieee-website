import fs from 'node:fs';
import path from 'node:path';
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
  assert.equal(ARCHIVE_DATA['2023'].events.length, 9);
  assert.equal(ARCHIVE_DATA['2024'].events.length, 4);
  assert.equal(ARCHIVE_DATA['2025'].events.length, 4);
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
  const sampleEvt = ARCHIVE_DATA['2022'].events[1];
  const fallback = resolveEventCarouselItems({
    ...sampleEvt,
    photos: [],
    photoCaptions: undefined,
  });
  assert.equal(fallback.length, 6);
  for (const item of fallback) {
    assert.ok(item.src.startsWith('data:image/svg+xml'));
    assert.ok(item.title.length > 0);
    assert.ok(item.subtitle.length > 0);
  }

  const eduverseSynthetic = resolveEventCarouselItems({
    ...ARCHIVE_DATA['2026'].events[1],
    photos: [],
    photoCaptions: undefined,
  });
  assert.equal(eduverseSynthetic.length, 7);
  assert.equal(eduverseSynthetic[0].title, 'ProtoBoot');
  assert.equal(eduverseSynthetic[6].title, 'EduTech Trivia');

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
    ...sampleEvt,
    photoCaptions: undefined,
    photos: ['/img/1.jpg', '/img/2.jpg', '/img/3.jpg'],
  });
  assert.equal(withPhotos.length, 3);
  assert.equal(withPhotos[0].src, '/img/1.jpg');
  assert.match(withPhotos[0].title, /Photo 1/);
});

test('event photo counts match matched folders, missing-folder events are removed, and all files exist on disk', () => {
  const expectedPhotoCounts: Record<string, number> = {
    '2022-event-1': 5,
    '2022-event-2': 9,
    '2022-event-3': 11,
    '2022-event-4': 3,
    '2022-event-5': 6,
    '2022-event-6': 1,
    '2022-event-7': 1,
    '2023-event-1': 1,
    '2023-event-2': 12,
    '2023-event-3': 4,
    '2023-event-4': 1,
    '2023-event-5': 4,
    '2023-event-6': 4,
    '2023-event-7': 1,
    '2023-event-9': 3,
    '2023-event-10': 3,
    '2024-event-1': 8,
    '2024-event-2': 11,
    '2024-event-3': 5,
    '2024-event-4': 1,
    '2025-event-1': 2,
    '2025-event-2': 6,
    '2025-event-3': 8,
    '2025-event-4': 14,
    '2026-event-1': 2,
    '2026-event-2': 7,
    '2026-event-3': 7,
    '2026-event-4': 2,
  };

  const allIds = Object.values(ARCHIVE_DATA).flatMap((yr) => yr.events.map((e) => e.id));
  assert.equal(allIds.includes('2023-event-8'), false);
  assert.equal(allIds.length, 28);

  assert.equal(ARCHIVE_DATA['2024'].events[2].title, 'Boot Camp on Learning Experience Design (LXD)');
  assert.equal(ARCHIVE_DATA['2024'].events[2].dateBadge, '20–21 June 2024');
  assert.equal(ARCHIVE_DATA['2024'].events[3].title, 'Zenith 2024 Outreach');
  assert.equal(ARCHIVE_DATA['2024'].events[3].dateBadge, '2024');

  assert.equal(ARCHIVE_DATA['2025'].events[0].title, 'ML Sprint 1.0');
  assert.equal(ARCHIVE_DATA['2025'].events[0].dateBadge, '8–12 September 2025');
  assert.equal(ARCHIVE_DATA['2025'].events[1].title, 'Automation4SDG – Pitch Fest');
  assert.equal(ARCHIVE_DATA['2025'].events[1].dateBadge, '15 September 2025');
  assert.equal(ARCHIVE_DATA['2025'].events[2].title, 'Zenith 2025 Outreach');
  assert.equal(ARCHIVE_DATA['2025'].events[2].dateBadge, '2025');
  assert.equal(ARCHIVE_DATA['2025'].events[3].title, 'Nextgen Motivation Talks 2025');
  assert.equal(ARCHIVE_DATA['2025'].events[3].dateBadge, '2025');

  for (const yearArchive of Object.values(ARCHIVE_DATA)) {
    for (const evt of yearArchive.events) {
      assert.ok(evt.photos.length > 0, `Event without photos should have been removed: ${evt.id}`);
      assert.equal(
        evt.photos.length,
        expectedPhotoCounts[evt.id],
        `Unexpected photo count for ${evt.id}`
      );
      const resolved = resolveEventCarouselItems(evt);
      assert.equal(resolved.length, evt.photos.length);
      assert.equal(evt.photoCaptions?.length, evt.photos.length, `Captions mismatch on ${evt.id}`);
      for (const photoPath of evt.photos) {
        const diskPath = path.resolve(process.cwd(), 'public', photoPath.replace(/^\/+/, ''));
        assert.ok(fs.existsSync(diskPath), `Missing public photo file: ${diskPath}`);
      }
    }
  }

  const dsBasics = ARCHIVE_DATA['2023'].events[1];
  const dsItems = resolveEventCarouselItems(dsBasics);
  assert.equal(dsItems.length, 12);
  for (let i = 0; i < 4; i++) {
    assert.match(dsItems[i].title, /Session 1/);
    assert.match(dsItems[i].subtitle, /Session 1/);
  }
  for (let i = 4; i < 8; i++) {
    assert.match(dsItems[i].title, /Session 2/);
    assert.match(dsItems[i].subtitle, /Session 2/);
  }
  for (let i = 8; i < 12; i++) {
    assert.match(dsItems[i].title, /Session 3/);
    assert.match(dsItems[i].subtitle, /Session 3/);
  }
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
