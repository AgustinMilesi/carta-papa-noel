import type { LetterData, PaperStyle, SealStyle, WishPriority } from '../types';

export const LETTER_PLACEHOLDER_EXAMPLE = `Buenos Aires, Diciembre de 2026

Estimado y Querido Papá Noel:

Espero que esta carta te encuentre muy bien en el Polo Norte, junto a tus renos y duendes. Me dirijo a vos con mucho respeto y toda la ilusión de esta Navidad.

Este año me esforcé por dar lo mejor de mí y compartir lindos momentos con las personas que quiero. Con mucho cariño te dejo abajo los regalos que me harían muy feliz encontrar bajo el árbol.

Te agradezco de corazón por mantener viva la magia de cada Nochebuena. Te voy a dejar algo rico junto al arbolito para tu viaje.

Con cariño y gratitud,
Tu nombre`;

const LEGACY_DEFAULT_INTRO =
  'Espero que esta carta te encuentre muy bien en el Polo Norte, rodeado de nieve brillante, tus renos y el incansable taller de los duendes. Me dirijo a vos con mucha ilusión y respeto al acercarse esta Nochebuena tan especial.';
const LEGACY_DEFAULT_BODY =
  'Durante todo este año me esforcé por dar lo mejor de mí, compartir lindos momentos con las personas que quiero y aprender de cada desafío. Con toda humildad, te dejo abajo una pequeña selección de deseos que me harían muy feliz encontrar junto al árbol de Navidad.';

/**
 * Unifies legacy multi-field letters into a single clean text string.
 * If an older account still has only our untouched factory default text,
 * returns '' so the user sees the disappearing grey placeholder instead of having to erase it.
 */
export function getUnifiedLetterText(letter: LetterData): string {
  const intro = (letter.intro || '').trim();
  const body = (letter.body || '').trim();
  const closing = (letter.closing || '').trim();
  const salutation = (letter.salutation || '').trim();

  // Detect untouched legacy factory defaults
  if (intro === LEGACY_DEFAULT_INTRO && body === LEGACY_DEFAULT_BODY) {
    return '';
  }

  // New unified format stores everything in `body` with empty `intro`/`closing`
  if (!intro && !closing) {
    return body;
  }

  // Combine custom legacy fields gracefully without losing user text
  const parts: string[] = [];
  if (salutation) parts.push(salutation);
  if (intro) parts.push(intro);
  if (body) parts.push(body);
  if (closing) parts.push(closing);
  return parts.join('\n\n');
}

export const SEAL_OPTIONS: { id: SealStyle; label: string; subtitle: string }[] = [
  { id: 'gold-santa', label: 'Sello Real Dorado', subtitle: 'Dorado' },
  { id: 'crimson-star', label: 'Estrella Escarlata', subtitle: 'Rojo' },
  { id: 'emerald-holly', label: 'Muérdago Pino', subtitle: 'Pino' },
  { id: 'royal-snowflake', label: 'Estrella Menta', subtitle: 'Menta' },
];

export const PAPER_OPTIONS: { id: PaperStyle; label: string; swatch: string }[] = [
  { id: 'parchment', label: 'Pergamino', swatch: 'linear-gradient(135deg, #fffdf4, #f5e1a4)' },
  { id: 'velvet-ivory', label: 'Marfil', swatch: 'linear-gradient(135deg, #ffffff, #f6e7d8)' },
  { id: 'starlight-cream', label: 'Crema Pino', swatch: 'linear-gradient(135deg, #fdfaf2, #e5dec5)' },
];

export const PRIORITY_LABELS: Record<
  WishPriority,
  { label: string; badgeClass: string; starCount: number }
> = {
  sueno: {
    label: 'Mi Mayor Sueño',
    badgeClass: 'priority-sueno',
    starCount: 3,
  },
  deseado: {
    label: 'Muy Deseado',
    badgeClass: 'priority-deseado',
    starCount: 2,
  },
  sorpresa: {
    label: 'Sorpresa Especial',
    badgeClass: 'priority-sorpresa',
    starCount: 1,
  },
};
