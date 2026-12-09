import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const CATEGORIAS = ['desayuno', 'comida', 'cena', 'snack', 'pre-entreno', 'post-entreno'] as const;
export const NIVELES = ['principiante', 'intermedio', 'avanzado'] as const;

// ASIN de Amazon.es: 10 caracteres alfanuméricos.
const material = z.array(z.object({ nombre: z.string(), asin: z.string().regex(/^[A-Z0-9]{10}$/).optional() })).default([]);

const recetas = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/recetas' }),
  schema: z.object({
    title: z.string().max(70),
    description: z.string().min(50).max(160),
    categoria: z.enum(CATEGORIAS),
    tiempoPrep: z.number().int().nonnegative(),
    tiempoCoccion: z.number().int().nonnegative(),
    raciones: z.number().int().positive(),
    kcal: z.number().int().positive(),
    proteina: z.number().nonnegative(),
    carbs: z.number().nonnegative(),
    grasa: z.number().nonnegative(),
    ingredientes: z.array(z.string()).min(1),
    pasos: z.array(z.string()).min(1),
    tags: z.array(z.string()).default([]),
    material,
    rutinas: z.array(reference('rutinas')).default([]),
    image: z.string().optional(),
    fecha: z.coerce.date(),
  }),
});

const rutinas = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/rutinas' }),
  schema: z.object({
    title: z.string().max(70),
    description: z.string().min(50).max(160),
    nivel: z.enum(NIVELES),
    duracionMin: z.number().int().positive(),
    lugar: z.enum(['casa', 'gimnasio', 'aire libre']),
    material,
    ejercicios: z
      .array(
        z.object({
          nombre: z.string(),
          series: z.number().int().positive(),
          reps: z.number().int().positive().optional(),
          segundos: z.number().int().positive().optional(),
          descanso: z.number().int().nonnegative(),
          nota: z.string().optional(),
        }).refine((e) => e.reps || e.segundos, 'cada ejercicio necesita reps o segundos'),
      )
      .min(1),
    recetas: z.array(reference('recetas')).default([]),
    fecha: z.coerce.date(),
  }),
});

export const collections = { recetas, rutinas };
