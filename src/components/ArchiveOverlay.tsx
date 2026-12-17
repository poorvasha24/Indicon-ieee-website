import { useCallback, useEffect, useMemo, useState } from 'react';
import { ARCHIVE_DATA } from '../data/archives';
import {
  CAROUSEL_AUTOPLAY_INTERVAL_SEC,
  resolveEventCarouselItems,
} from '../data/carouselArchive';
import CircularCarousel from './CircularCarousel';

interface ArchiveOverlayProps {
  year: string;
  onCloseBook: () => void;
}

export function ArchiveOverlay({ year, onCloseBook }: ArchiveOverlayProps) {
  const archive = ARCHIVE_DATA[year];
  const [entered, setEntered] = useState(false);
  const [selectedEventIndex, setSelectedEventIndex] = useState(0);
  const [activeCardIndex, setActiveCardIndex] = useState(0);

  useEffect(() => {
    setSelectedEventIndex(0);
    setActiveCardIndex(0);
    const id = window.requestAnimationFrame(() => {
      setEntered(true);
    });
    return () => window.cancelAnimationFrame(id);
  }, [year]);

  const events = archive ? archive.events : [];
  const safeEventIndex =
    events.length > 0 ? selectedEventIndex % events.length : 0;
  const activeEvent = events[safeEventIndex];

  const carouselItems = useMemo(() => {
    if (!activeEvent) return [];
    return resolveEventCarouselItems(activeEvent);
  }, [activeEvent]);

  const safeCardIndex =
    carouselItems.length > 0 ? activeCardIndex % carouselItems.length : 0;
  const activeItem = carouselItems[safeCardIndex];

  const handleSelectEvent = useCallback((index: number) => {
    setSelectedEventIndex(index);
    setActiveCardIndex(0);
  }, []);

  if (!archive || !activeEvent) return null;

  return (
    <div
      className={`archive-overlay${entered ? ' entered' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="archive-heading"
    >
      <div className="archive-shell">
        {/* Top Bar + Event Selector Buttons + Divider */}
        <header className="archive-header-bar">
          <div className="archive-header-top">
            <div className="archive-header-copy">
              <p className="archive-kicker">
                <span>{archive.institution}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Volume {archive.year}</span>
                <span aria-hidden="true">·</span>
                <span>{archive.editionTitle}</span>
              </p>
              <h1 id="archive-heading" className="archive-title">
                IEEE EDUCATION SOCIETY — {archive.year} ARCHIVES
              </h1>
            </div>

            <button
              type="button"
              className="archive-close-btn"
              onClick={onCloseBook}
            >
              Close Book &amp; Return to Shelf
            </button>
          </div>

          {events.length > 1 && (
            <nav
              className="event-tabs-bar"
              aria-label={`${archive.year} archive events`}
            >
              <div className="event-tabs-list" role="tablist">
                {events.map((evt, idx) => {
                  const isActive = idx === safeEventIndex;
                  return (
                    <button
                      key={evt.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`event-tab-btn${isActive ? ' active' : ''}`}
                      onClick={() => handleSelectEvent(idx)}
                    >
                      <span className="tabular-nums">Event {evt.eventNumber}</span>
                    </button>
                  );
                })}
              </div>
            </nav>
          )}
        </header>

        {/* Main Archival Carousel Stage */}
        <section
          className="carousel-archive-main"
          data-event-id={activeEvent.id}
          data-event-number={activeEvent.eventNumber}
          aria-labelledby="active-event-heading"
        >
          {/* Event Title Centered Right Below Event Tabs */}
          <div className="carousel-event-heading-wrap">
            <h2 id="active-event-heading" className="carousel-event-title">
              {activeEvent.eventNumber}. {activeEvent.title}
            </h2>
          </div>

          {/* 3D Cylindrical Circular Carousel */}
          <div
            className="carousel-stage-wrap"
            data-testid="circular-carousel-stage"
          >
            <CircularCarousel
              key={activeEvent.id}
              items={carouselItems}
              preset="cylinder"
              intro="rise"
              cardWidth={410}
              aspectRatio={activeEvent.photos.length > 0 ? 1.24 : 1.04}
              gap={54}
              radiusScale={1.36}
              perspective={3000}
              cornerRadius={16}
              autoplay="step"
              interval={CAROUSEL_AUTOPLAY_INTERVAL_SEC}
              pauseOnHover={false}
              fadeColor="#0c0907"
              depthFade={0.88}
              captions={false}
              onChange={setActiveCardIndex}
            />
          </div>

          {/* Synchronized Photo Caption + Structured "ABOUT THE EVENT" Below Carousel */}
          <div className="carousel-below-stack">
            {activeItem && (
              <div
                className="carousel-caption-block"
                data-testid="carousel-active-caption"
                aria-live="polite"
              >
                <div
                  key={`${activeEvent.id}-${safeCardIndex}`}
                  className="carousel-caption-copy"
                >
                  <p className="carousel-caption-title">{activeItem.title}</p>
                  {activeItem.subtitle && (
                    <p className="carousel-caption-subtitle">
                      {activeItem.subtitle}
                    </p>
                  )}
                </div>
                <p
                  className="carousel-caption-counter tabular-nums"
                  data-testid="carousel-active-counter"
                >
                  {String(safeCardIndex + 1).padStart(2, '0')} /{' '}
                  {String(carouselItems.length).padStart(2, '0')}
                </p>
              </div>
            )}

            <article
              className="carousel-event-about"
              data-testid="carousel-event-details"
              aria-labelledby="about-event-heading"
            >
              <div className="about-event-header">
                <h3 id="about-event-heading" className="about-event-heading">
                  ABOUT THE EVENT
                </h3>
                <div className="about-event-divider" aria-hidden="true" />
                <span
                  className={`about-tone-pill about-tone-pill--${activeEvent.categoryTone}`}
                  data-testid="about-category-badge"
                >
                  {activeEvent.categoryBadge}
                </span>
              </div>

              {activeEvent.prizePool && (
                <div className="about-prize-banner" data-testid="about-prize-pool">
                  <span className="about-prize-label">PRIZE POOL:</span>
                  <span className="about-prize-value">{activeEvent.prizePool}</span>
                </div>
              )}

              <div className="about-meta-grid">
                <div className="about-meta-card about-card-tone--amber">
                  <span className="about-tone-pill about-tone-pill--amber">
                    DATE &amp; VENUE · {activeEvent.dateBadge}
                  </span>
                  <p className="about-card-title">{activeEvent.dateVenue}</p>
                </div>

                <div className="about-meta-card about-card-tone--cyan">
                  <span className="about-tone-pill about-tone-pill--cyan">
                    {activeEvent.speakerBadge}
                  </span>
                  <p className="about-card-title">{activeEvent.resourcePersons}</p>
                </div>

                {activeEvent.organizingCommittee && (
                  <div
                    className={`about-meta-card about-meta-card--full about-card-tone--${
                      activeEvent.categoryTone === 'emerald' ? 'emerald' : 'amber'
                    }`}
                  >
                    <span
                      className={`about-tone-pill about-tone-pill--${
                        activeEvent.categoryTone === 'emerald' ? 'emerald' : 'amber'
                      }`}
                    >
                      {activeEvent.committeeBadge ?? 'ORGANIZING COMMITTEE'}
                    </span>
                    <p className="about-card-title">
                      {activeEvent.organizingCommittee}
                    </p>
                  </div>
                )}
              </div>

              <div
                className={`about-overview-block about-card-tone--${activeEvent.categoryTone}`}
                data-testid="about-event-overview"
              >
                <span
                  className={`about-tone-pill about-tone-pill--${activeEvent.categoryTone}`}
                >
                  EVENT OVERVIEW
                </span>

                <p className="about-overview-text">
                  {activeEvent.overviewSegments.map((segment, idx) =>
                    segment.tone ? (
                      <span
                        key={`${activeEvent.id}-seg-${idx}`}
                        className={`about-inline-hl about-inline-hl--${segment.tone}`}
                      >
                        {segment.text}
                      </span>
                    ) : (
                      <span key={`${activeEvent.id}-seg-${idx}`}>
                        {segment.text}
                      </span>
                    )
                  )}
                </p>

                {activeEvent.overviewBullets.length > 0 && (
                  <ul className="about-overview-bullets">
                    {activeEvent.overviewBullets.map((bullet) => (
                      <li key={bullet.label} className="about-overview-bullet">
                        <span
                          className={`about-bullet-dot about-bullet-dot--${bullet.tone}`}
                          aria-hidden="true"
                        />
                        <p className="about-bullet-copy">
                          <strong
                            className={`about-bullet-label about-inline-hl--${bullet.tone}`}
                          >
                            {bullet.label}:
                          </strong>{' '}
                          {bullet.text}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}

                {activeEvent.highlightChips.length > 0 && (
                  <div
                    className="about-chips-row"
                    data-testid="about-highlight-chips"
                  >
                    {activeEvent.highlightChips.map((chip) => (
                      <span
                        key={chip.label}
                        className={`about-tone-pill about-tone-pill--${chip.tone}`}
                      >
                        {chip.label}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {activeEvent.subEvents && activeEvent.subEvents.length > 0 && (
                <div
                  className="about-subevents-block"
                  data-testid="about-subevents"
                >
                  <div className="about-subevents-header">
                    <span className="about-tone-pill about-tone-pill--cyan">
                      SUB-EVENTS &amp; PROGRAM MODULES ({activeEvent.subEvents.length})
                    </span>
                  </div>
                  <ul className="about-subevents-list">
                    {activeEvent.subEvents.map((sub) => (
                      <li
                        key={sub.name}
                        className={`about-subevent-card about-card-tone--${sub.tone}`}
                      >
                        <span
                          className={`about-tone-pill about-tone-pill--${sub.tone}`}
                        >
                          {sub.schedule}
                        </span>
                        <h4 className="about-subevent-name">{sub.name}</h4>
                        <p className="about-subevent-summary">{sub.summary}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          </div>
        </section>
      </div>
    </div>
  );
}
