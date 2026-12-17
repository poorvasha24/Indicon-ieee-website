import { ArchiveEvent } from './archives';
import { buildSquareArchivalPlateDataUrl } from './archivalCardImages';

export interface CarouselPhotoItem {
  src: string;
  alt: string;
  title: string;
  subtitle: string;
  fit?: 'cover' | 'contain';
}

export const CAROUSEL_AUTOPLAY_INTERVAL_SEC = 3;

const PLATE_MOMENT_TITLES = [
  'Opening Session & Assembly',
  'Keynote & Technical Briefing',
  'Hands-On Collaborative Build',
  'Mentorship & Peer Review',
  'Project Showcase & Evaluation',
  'Chapter Chronicle & Recognition',
];

const PLATE_CONTEXT_SUBTITLES = [
  'Plate I · Opening Folio',
  'Plate II · Session Record',
  'Plate III · Chapter Chronicle',
  'Plate IV · Assembly Highlights',
  'Plate V · Showcase & Review',
  'Plate VI · Commemorative Archive',
];

export function resolveEventCarouselItems(
  event: ArchiveEvent
): CarouselPhotoItem[] {
  const realUrls = event.photos.map((p) => p.trim()).filter(Boolean);

  if (realUrls.length > 0) {
    return realUrls.map((src, index) => {
      const caption = event.photoCaptions?.[index];
      return {
        src,
        alt: caption
          ? `${event.eventNumber}. ${event.title} — ${caption.title}`
          : `${event.eventNumber}. ${event.title} — Photo ${index + 1}`,
        title: caption?.title ?? `${event.title} — Photo ${index + 1}`,
        subtitle:
          caption?.subtitle ??
          `Archival Photograph ${index + 1} of ${realUrls.length}`,
        fit: 'contain',
      };
    });
  }

  const subEvents = event.subEvents ?? [];
  const totalCards = Math.max(6, subEvents.length);

  return Array.from({ length: totalCards }, (_, index) => {
    const basePlate = event.defaultSlides[index % event.defaultSlides.length];
    const subEvent = subEvents[index];

    const momentTitle = subEvent
      ? subEvent.name
      : index < event.defaultSlides.length
        ? basePlate.headline === event.title
          ? basePlate.subline
          : basePlate.headline
        : `${PLATE_MOMENT_TITLES[index % PLATE_MOMENT_TITLES.length]} · ${event.title}`;

    const momentSubtitle = subEvent
      ? subEvent.schedule
        ? `${subEvent.schedule} · ${subEvent.summary}`
        : subEvent.summary
      : PLATE_CONTEXT_SUBTITLES[index % PLATE_CONTEXT_SUBTITLES.length];

    const syntheticPlate = {
      ...basePlate,
      id: `${event.id}-ring-${index + 1}`,
      headline: momentTitle,
    };

    return {
      src: buildSquareArchivalPlateDataUrl(syntheticPlate, index, totalCards),
      alt: `${event.eventNumber}. ${event.title} — ${momentTitle}`,
      title: momentTitle,
      subtitle: momentSubtitle,
    };
  });
}
