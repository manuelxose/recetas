import { getCollection, type CollectionEntry } from 'astro:content';
import type { CATEGORIAS } from '../content.config';

export const SITE = {
  name: 'Recetas y Ejercicio',
  url: 'https://recetasyejercicio.com',
  description: 'Recetas saludables y rutinas de ejercicio que encajan entre sí: qué comer antes y después de entrenar, en casa o en el gimnasio.',
  // TODO antes de publicar: datos reales del titular (obligatorio por LSSI art. 10).
  titular: '[NOMBRE O RAZÓN SOCIAL]',
  nif: '[NIF/CIF]',
  domicilio: '[DIRECCIÓN POSTAL]',
  email: '[EMAIL DE CONTACTO]',
};

export const ENV = {
  adsenseClient: import.meta.env.PUBLIC_ADSENSE_CLIENT as string | undefined,
  adsenseSlot: import.meta.env.PUBLIC_ADSENSE_SLOT as string | undefined,
  amazonTag: import.meta.env.PUBLIC_AMAZON_TAG as string | undefined,
  newsletterAction: import.meta.env.PUBLIC_NEWSLETTER_ACTION as string | undefined,
  cfAnalyticsToken: import.meta.env.PUBLIC_CF_ANALYTICS_TOKEN as string | undefined,
};

type Categoria = (typeof CATEGORIAS)[number];
export const CATEGORIA_INFO: Record<Categoria, { label: string; intro: string }> = {
  desayuno: { label: 'Desayunos', intro: 'Desayunos saludables y saciantes para empezar el día con energía, muchos listos en menos de 10 minutos.' },
  comida: { label: 'Comidas', intro: 'Platos principales equilibrados, con buena proteína y fáciles de preparar en táper.' },
  cena: { label: 'Cenas', intro: 'Cenas ligeras pero completas, que ayudan a recuperar sin acostarte pesado.' },
  snack: { label: 'Snacks', intro: 'Tentempiés sanos para media mañana o media tarde, dulces y salados.' },
  'pre-entreno': { label: 'Pre-entreno', intro: 'Qué comer antes de entrenar: energía de fácil digestión entre 30 y 90 minutos antes.' },
  'post-entreno': { label: 'Post-entreno', intro: 'Comidas post-entreno altas en proteína para recuperar músculo después del ejercicio.' },
};

export const minutos = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ''}`.trim() : `${m} min`);
export const isoDuration = (m: number) => `PT${m}M`;

const porFecha = <T extends { data: { fecha: Date } }>(a: T, b: T) => b.data.fecha.getTime() - a.data.fecha.getTime();
export const getRecetas = async () => (await getCollection('recetas')).sort(porFecha);
export const getRutinas = async () => (await getCollection('rutinas')).sort(porFecha);
export const getGuias = async () => (await getCollection('guias')).sort(porFecha);

// Reparto de calorías por macro (4/4/9 kcal por gramo), en % enteros que suman 100.
export function macroPct({ proteina, carbs, grasa }: { proteina: number; carbs: number; grasa: number }) {
  const kp = proteina * 4, kc = carbs * 4, kf = grasa * 9;
  const total = kp + kc + kf || 1;
  const p = Math.round((kp / total) * 100), c = Math.round((kc / total) * 100);
  return { p, c, f: 100 - p - c };
}

// Los cruces receta↔rutina se declaran en un solo lado; aquí se unen ambos sentidos.
export async function rutinasDeReceta(receta: CollectionEntry<'recetas'>) {
  const ids = new Set(receta.data.rutinas.map((r) => r.id));
  return (await getRutinas()).filter((r) => ids.has(r.id) || r.data.recetas.some((x) => x.id === receta.id));
}
export async function recetasDeRutina(rutina: CollectionEntry<'rutinas'>) {
  const ids = new Set(rutina.data.recetas.map((r) => r.id));
  return (await getRecetas()).filter((r) => ids.has(r.id) || r.data.rutinas.some((x) => x.id === rutina.id));
}
