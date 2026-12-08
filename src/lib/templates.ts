import type { LetterData, PaperStyle, SealStyle, WishPriority } from '../types';

export const LETTER_PLACEHOLDER_EXAMPLE = `Querido Papá Noel,

Este año me porté muy bien.
Para esta Navidad me gustaría pedirte los regalos que puse abajo.

¡Muchas gracias! Te dejo galletitas junto al árbol.`;

const LEGACY_DEFAULT_INTRO =
  'Espero que esta carta te encuentre muy bien en el Polo Norte, rodeado de nieve brillante, tus renos y el incansable taller de los duendes. Me dirijo a vos con mucha ilusión y respeto al acercarse esta Nochebuena tan especial.';
const LEGACY_DEFAULT_BODY =
  'Durante todo este año me esforcé por dar lo mejor de mí, compartir lindos momentos con las personas que quiero y aprender de cada desafío. Con toda humildad, te dejo abajo una pequeña selección de deseos que me harían muy feliz encontrar junto al árbol de Navidad.';

/**
 * Unifies legacy multi-field letters into a single clean text string.
 * If an older account still has only untouched factory default text,
 * returns '' so the user sees the disappearing grey example immediately.
 */
export function getUnifiedLetterText(letter: LetterData): string {
  const intro = (letter.intro || '').trim();
  const body = (letter.body || '').trim();
  const closing = (letter.closing || '').trim();
  const salutation = (letter.salutation || '').trim();

  if (intro === LEGACY_DEFAULT_INTRO && body === LEGACY_DEFAULT_BODY) {
    return '';
  }

  if (!intro && !closing) {
    return body;
  }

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
  { id: 'parchment', label: 'Crema Suave', swatch: '#FFFDF6' },
  { id: 'velvet-ivory', label: 'Blanco Puro', swatch: '#FFFFFF' },
  { id: 'starlight-cream', label: 'Marfil Cálido', swatch: '#FAF5E8' },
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
