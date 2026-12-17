import { SlideMotif, ThemedSlidePlate } from './archives';

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapTextLines(
  text: string,
  maxCharsPerLine: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (lines.length >= maxLines) {
        current = '';
        break;
      }
      current =
        word.length > maxCharsPerLine
          ? `${word.slice(0, maxCharsPerLine - 1)}…`
          : word;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  return lines.map((line) => escapeXml(line));
}

function buildMotifVector(motif: SlideMotif, ink: string, accent: string): string {
  switch (motif) {
    case 'hackathon':
      return `
        <rect x="-155" y="-92" width="136" height="98" rx="8" stroke="${ink}" stroke-width="4" opacity="0.78" />
        <line x1="-155" y1="-64" x2="-19" y2="-64" stroke="${ink}" stroke-width="3" opacity="0.65" />
        <path d="M-124 -34 L-96 -14 L-124 6" stroke="${accent}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
        <line x1="-82" y1="6" x2="-42" y2="6" stroke="${accent}" stroke-width="5" stroke-linecap="round" />
        <rect x="34" y="-82" width="122" height="128" rx="8" stroke="${ink}" stroke-width="4" opacity="0.78" />
        <line x1="56" y1="-44" x2="134" y2="-44" stroke="${accent}" stroke-width="5" stroke-linecap="round" />
        <line x1="56" y1="-12" x2="134" y2="-12" stroke="${ink}" stroke-width="3.5" opacity="0.6" />
        <line x1="56" y1="18" x2="118" y2="18" stroke="${ink}" stroke-width="3.5" opacity="0.6" />
        <circle cx="0" cy="0" r="42" stroke="${accent}" stroke-width="4" />
      `;
    case 'festival':
      return `
        <path d="M-175 88 L0 -105 L175 88 Z" stroke="${ink}" stroke-width="4" opacity="0.76" stroke-linejoin="round" />
        <polygon points="0,-46 14,-10 52,-8 22,15 32,52 0,30 -32,52 -22,15 -52,-8 -14,-10" stroke="${accent}" stroke-width="4.5" stroke-linejoin="round" />
        <line x1="-195" y1="88" x2="195" y2="88" stroke="${accent}" stroke-width="4.5" />
        <circle cx="-122" cy="-54" r="18" stroke="${accent}" stroke-width="3.5" opacity="0.75" />
        <circle cx="122" cy="-54" r="18" stroke="${accent}" stroke-width="3.5" opacity="0.75" />
      `;
    case 'rural':
      return `
        <path d="M-210 74 Q-105 12 0 58 T210 46" stroke="${accent}" stroke-width="4.5" />
        <path d="M-210 100 Q-95 48 20 88 T210 74" stroke="${ink}" stroke-width="3" opacity="0.55" />
        <path d="M-112 52 L-112 -18 L-56 -54 L0 -18 L0 52" stroke="${ink}" stroke-width="4" opacity="0.8" />
        <rect x="-72" y="8" width="32" height="44" stroke="${accent}" stroke-width="3.5" />
        <circle cx="114" cy="-46" r="28" stroke="${accent}" stroke-width="4" />
        <path d="M72 58 C80 10, 114 4, 114 46 C114 4, 148 10, 156 58" stroke="${ink}" stroke-width="4" opacity="0.74" />
      `;
    case 'web':
    case 'ai':
      return `
        <circle cx="0" cy="0" r="70" stroke="${ink}" stroke-width="4" opacity="0.78" />
        <ellipse cx="0" cy="0" rx="70" ry="26" stroke="${accent}" stroke-width="3.5" />
        <ellipse cx="0" cy="0" rx="26" ry="70" stroke="${accent}" stroke-width="3.5" />
        <circle cx="-154" cy="-50" r="22" stroke="${ink}" stroke-width="3.5" opacity="0.72" />
        <circle cx="154" cy="-50" r="22" stroke="${ink}" stroke-width="3.5" opacity="0.72" />
        <circle cx="-154" cy="50" r="22" stroke="${ink}" stroke-width="3.5" opacity="0.72" />
        <circle cx="154" cy="50" r="22" stroke="${ink}" stroke-width="3.5" opacity="0.72" />
        <line x1="-132" y1="-42" x2="-70" y2="-18" stroke="${accent}" stroke-width="3" stroke-dasharray="7 6" />
        <line x1="132" y1="-42" x2="70" y2="-18" stroke="${accent}" stroke-width="3" stroke-dasharray="7 6" />
        <line x1="-132" y1="42" x2="-70" y2="18" stroke="${accent}" stroke-width="3" stroke-dasharray="7 6" />
        <line x1="132" y1="42" x2="70" y2="18" stroke="${accent}" stroke-width="3" stroke-dasharray="7 6" />
      `;
    case 'blockchain':
      return `
        <g transform="translate(-132, 0)">
          <polygon points="0,-54 47,-27 47,27 0,54 -47,27 -47,-27" stroke="${ink}" stroke-width="4" opacity="0.82" />
          <circle cx="0" cy="0" r="16" stroke="${accent}" stroke-width="3" />
        </g>
        <g transform="translate(0, 0)">
          <polygon points="0,-54 47,-27 47,27 0,54 -47,27 -47,-27" stroke="${accent}" stroke-width="4.5" />
          <circle cx="0" cy="0" r="16" stroke="${ink}" stroke-width="3" />
        </g>
        <g transform="translate(132, 0)">
          <polygon points="0,-54 47,-27 47,27 0,54 -47,27 -47,-27" stroke="${ink}" stroke-width="4" opacity="0.82" />
          <circle cx="0" cy="0" r="16" stroke="${accent}" stroke-width="3" />
        </g>
        <line x1="-85" y1="0" x2="-47" y2="0" stroke="${accent}" stroke-width="4" />
        <line x1="47" y1="0" x2="85" y2="0" stroke="${accent}" stroke-width="4" />
      `;
    case 'workshop':
      return `
        <rect x="-176" y="-86" width="352" height="172" rx="10" stroke="${ink}" stroke-width="3.8" opacity="0.75" />
        <polyline points="-144,44 -86,14 -28,28 30,-28 88,-10 146,-54" stroke="${accent}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="-144" cy="44" r="7" fill="${ink}" />
        <circle cx="-86" cy="14" r="7" fill="${ink}" />
        <circle cx="-28" cy="28" r="7" fill="${ink}" />
        <circle cx="30" cy="-28" r="7" fill="${ink}" />
        <circle cx="88" cy="-10" r="7" fill="${ink}" />
        <circle cx="146" cy="-54" r="7" fill="${ink}" />
      `;
    case 'quiz':
      return `
        <path d="M-136 -72 C-136 -72 -46 -64 0 -38 C46 -64 136 -72 136 -72 L136 70 C136 70 46 62 0 88 C-46 62 -136 70 -136 70 Z" stroke="${ink}" stroke-width="4" opacity="0.8" />
        <line x1="0" y1="-38" x2="0" y2="88" stroke="${accent}" stroke-width="4" />
        <line x1="-102" y1="-30" x2="-26" y2="-18" stroke="${ink}" stroke-width="3.2" opacity="0.65" />
        <line x1="-102" y1="4" x2="-26" y2="16" stroke="${ink}" stroke-width="3.2" opacity="0.65" />
        <line x1="-102" y1="38" x2="-34" y2="48" stroke="${ink}" stroke-width="3.2" opacity="0.65" />
        <line x1="26" y1="-18" x2="102" y2="-30" stroke="${accent}" stroke-width="3.5" />
        <line x1="26" y1="16" x2="102" y2="4" stroke="${ink}" stroke-width="3.2" opacity="0.65" />
      `;
    default:
      return `
        <line x1="-175" y1="84" x2="175" y2="84" stroke="${ink}" stroke-width="4.5" opacity="0.8" />
        <polygon points="-155,-42 0,-100 155,-42" stroke="${ink}" stroke-width="4" opacity="0.82" />
        <line x1="-132" y1="-42" x2="-132" y2="84" stroke="${ink}" stroke-width="3.8" opacity="0.72" />
        <line x1="-50" y1="-42" x2="-50" y2="84" stroke="${ink}" stroke-width="3.8" opacity="0.72" />
        <line x1="50" y1="-42" x2="50" y2="84" stroke="${ink}" stroke-width="3.8" opacity="0.72" />
        <line x1="132" y1="-42" x2="132" y2="84" stroke="${ink}" stroke-width="3.8" opacity="0.72" />
        <circle cx="0" cy="20" r="36" stroke="${accent}" stroke-width="4.2" />
        <circle cx="0" cy="20" r="16" stroke="${ink}" stroke-width="3" />
      `;
  }
}

export function buildSquareArchivalPlateDataUrl(
  plate: ThemedSlidePlate,
  variantIndex: number,
  totalVariants: number
): string {
  const { paper, sky, ink, accent } = plate.palette;
  const shiftX = ((variantIndex % 3) - 1) * 24;
  const ringScale = 0.92 + (variantIndex % 3) * 0.08;
  const plateNum = String(variantIndex + 1).padStart(2, '0');
  const totalStr = String(totalVariants).padStart(2, '0');
  const wrappedLines = wrapTextLines(plate.headline, 36, 2);
  const labelSvg =
    wrappedLines.length === 2
      ? `
  <text x="360" y="618" text-anchor="middle" fill="${ink}" fill-opacity="0.86" font-family="Georgia, serif" font-size="21" font-weight="bold">${wrappedLines[0]}</text>
  <text x="360" y="647" text-anchor="middle" fill="${ink}" fill-opacity="0.86" font-family="Georgia, serif" font-size="21" font-weight="bold">${wrappedLines[1]}</text>`
      : `
  <text x="360" y="636" text-anchor="middle" fill="${ink}" fill-opacity="0.86" font-family="Georgia, serif" font-size="22" font-weight="bold">${wrappedLines[0] ?? ''}</text>`;

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 720" width="720" height="720">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${paper}" />
      <stop offset="52%" stop-color="${sky}" />
      <stop offset="100%" stop-color="${paper}" />
    </linearGradient>
    <radialGradient id="vignette" cx="50%" cy="46%" r="62%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.22" />
      <stop offset="68%" stop-color="${accent}" stop-opacity="0.06" />
      <stop offset="100%" stop-color="${ink}" stop-opacity="0.22" />
    </radialGradient>
  </defs>

  <rect width="720" height="720" fill="url(#bg)" />
  <rect width="720" height="720" fill="url(#vignette)" />

  <g opacity="0.14" stroke="${ink}" stroke-width="1">
    <line x1="0" y1="180" x2="720" y2="180" />
    <line x1="0" y1="360" x2="720" y2="360" />
    <line x1="0" y1="540" x2="720" y2="540" />
    <line x1="180" y1="0" x2="180" y2="720" />
    <line x1="360" y1="0" x2="360" y2="720" />
    <line x1="540" y1="0" x2="540" y2="720" />
  </g>

  <rect x="28" y="28" width="664" height="664" rx="18" fill="none" stroke="${ink}" stroke-opacity="0.22" stroke-width="1.5" />
  <rect x="40" y="40" width="640" height="640" rx="12" fill="none" stroke="${accent}" stroke-opacity="0.32" stroke-width="1" />

  <text x="64" y="78" fill="${ink}" fill-opacity="0.62" font-family="Georgia, serif" font-size="18" letter-spacing="2.5">FOLIO ${plateNum} / ${totalStr}</text>

  <g transform="translate(${360 + shiftX}, 324) scale(${ringScale})" fill="none">
    <circle cx="0" cy="0" r="200" stroke="${ink}" stroke-width="1.5" opacity="0.24" />
    <circle cx="0" cy="0" r="160" stroke="${accent}" stroke-width="2" stroke-dasharray="9 7" opacity="0.48" />
    <circle cx="0" cy="0" r="118" stroke="${ink}" stroke-width="1.5" opacity="0.34" />
    ${buildMotifVector(plate.motif, ink, accent)}
  </g>
${labelSvg}
</svg>`.trim();

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
