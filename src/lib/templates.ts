import type { PaperStyle, SealStyle, WishPriority } from '../types';

export interface FormalTemplate {
  id: string;
  name: string;
  badge: string;
  salutation: string;
  intro: string;
  body: string;
  closing: string;
}

export const FORMAL_TEMPLATES: FormalTemplate[] = [
  {
    id: 'clasica-formal',
    name: 'Clásica Formal',
    badge: 'Elegante y respetuosa',
    salutation: 'Estimado y Querido Papá Noel,',
    intro:
      'Espero que esta carta te encuentre muy bien en el Polo Norte, rodeado de nieve brillante, tus fieles renos y el incansable taller de los duendes. Me dirijo a vos con profundo respeto y toda la ilusión que trae esta Nochebuena.',
    body:
      'A lo largo de este año me esforcé por dar lo mejor de mí, cuidar a las personas que amo y crecer con cada aprendizaje. Con mucha humildad, te comparto a continuación algunos deseos especiales que me llenarían de alegría encontrar bajo el árbol de Navidad.',
    closing:
      'Te agradezco de corazón por mantener viva la magia navideña en cada hogar del mundo. Te dejaré algo delicioso junto al arbolito para vos y tus renos en su largo recorrido nocturno. Te deseo una Nochebuena llena de paz y estrellas.',
  },
  {
    id: 'poetica-brillante',
    name: 'Poética Navideña',
    badge: 'Mágica y emotiva',
    salutation: 'Muy Querido Papá Noel del Polo Norte,',
    intro:
      'Mientras las luces doradas del árbol iluminan la casa y diciembre nos envuelve en su magia, tomo pluma y papel para escribirte con el corazón lleno de esperanza y gratitud.',
    body:
      'Este año estuvo lleno de momentos inolvidables, desafíos superados y sueños que siguieron creciendo como chispas de luz. Si tu trineo tiene un pequeño espacio entre tantas estrellas, estos son los regalos que me harían sonreír esta Navidad:',
    closing:
      'Más allá de cualquier obsequio, mi mayor deseo es salud, unión y felicidad para mi familia y amigos. Que la estrella de Belén guíe tu trineo con suavidad por el cielo estrellado.',
  },
  {
    id: 'gratitud-hogar',
    name: 'Gratitud y Deseos',
    badge: 'Cálida y sincera',
    salutation: 'Apreciado Papá Noel,',
    intro:
      'Recibe un cordial y afectuoso saludo desde mi hogar en estas fechas tan esperadas. Antes de pedirte cualquier presente, deseo agradecerte por cada sonrisa que regalás en Nochebuena.',
    body:
      'He trabajado con dedicación y compromiso durante todo el año, buscando ser una mejor persona día tras día. Con ilusión y cariño, dejo detalladas mis peticiones navideñas en la galería de regalos adjunta a esta carta:',
    closing:
      'Confío en tu generosidad y en el encanto único de la Navidad. Te envío un abrazo enorme para vos, Mamá Noel y cada duende de tu taller.',
  },
];

export const SEAL_OPTIONS: { id: SealStyle; label: string; subtitle: string }[] = [
  { id: 'gold-santa', label: 'Sello Real Dorado', subtitle: 'Oro bruñido' },
  { id: 'crimson-star', label: 'Estrella Carmesí', subtitle: 'Lacre rubí' },
  { id: 'emerald-holly', label: 'Muérdago Esmeralda', subtitle: 'Verde bosque' },
  { id: 'royal-snowflake', label: 'Copo Celestial', subtitle: 'Zafiro polar' },
];

export const PAPER_OPTIONS: { id: PaperStyle; label: string; swatch: string }[] = [
  { id: 'parchment', label: 'Pergamino Dorado', swatch: 'linear-gradient(135deg, #fff9e8, #f2dfb6)' },
  { id: 'velvet-ivory', label: 'Marfil Imperial', swatch: 'linear-gradient(135deg, #fffdf9, #f7ece4)' },
  { id: 'starlight-cream', label: 'Crema Estrellada', swatch: 'linear-gradient(135deg, #fbf7ef, #eadcc2)' },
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
