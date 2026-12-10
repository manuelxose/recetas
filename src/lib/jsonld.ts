import type { CollectionEntry } from 'astro:content';
import { SITE, CATEGORIA_INFO, isoDuration } from './site';

const abs = (path: string) => new URL(path, SITE.url).href;
const org = { '@type': 'Organization', name: SITE.name, url: SITE.url, logo: abs('/logo.png') };

export const organizationLd = () => ({ '@context': 'https://schema.org', ...org });

export const websiteLd = () => ({ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.url, inLanguage: 'es-ES' });

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
});

export function recipeLd(r: CollectionEntry<'recetas'>) {
  const d = r.data;
  return {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: d.title,
    description: d.description,
    ...(d.image && { image: [abs(d.image)] }),
    author: org,
    publisher: org,
    datePublished: d.fecha.toISOString().slice(0, 10),
    prepTime: isoDuration(d.tiempoPrep),
    cookTime: isoDuration(d.tiempoCoccion),
    totalTime: isoDuration(d.tiempoPrep + d.tiempoCoccion),
    recipeYield: `${d.raciones} ${d.raciones === 1 ? 'ración' : 'raciones'}`,
    recipeCategory: CATEGORIA_INFO[d.categoria].label,
    keywords: d.tags.join(', '),
    nutrition: {
      '@type': 'NutritionInformation',
      servingSize: '1 ración',
      calories: `${d.kcal} kcal`,
      proteinContent: `${d.proteina} g`,
      carbohydrateContent: `${d.carbs} g`,
      fatContent: `${d.grasa} g`,
    },
    recipeIngredient: d.ingredientes,
    recipeInstructions: d.pasos.map((text, i) => ({ '@type': 'HowToStep', position: i + 1, text })),
    url: abs(`/recetas/${r.id}/`),
  };
}

export const faqLd = (items: { q: string; a: string }[]) =>
  items.length
    ? [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map((it) => ({ '@type': 'Question', name: it.q, acceptedAnswer: { '@type': 'Answer', text: it.a } })) }]
    : [];

export function articleLd(g: CollectionEntry<'guias'>) {
  const d = g.data;
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: d.title,
    description: d.description,
    ...(d.image && { image: [abs(d.image)] }),
    author: org,
    publisher: org,
    datePublished: d.fecha.toISOString().slice(0, 10),
    dateModified: (d.actualizado ?? d.fecha).toISOString().slice(0, 10),
    inLanguage: 'es-ES',
    mainEntityOfPage: abs(`/guias/${g.id}/`),
  };
}

export function exercisePlanLd(r: CollectionEntry<'rutinas'>) {
  const d = r.data;
  return {
    '@context': 'https://schema.org',
    '@type': 'ExercisePlan',
    name: d.title,
    description: d.description,
    activityDuration: isoDuration(d.duracionMin),
    ...(d.image && { image: [abs(d.image)] }),
    author: org,
    url: abs(`/rutinas/${r.id}/`),
  };
}
