// Calculadora de gasto calórico (Mifflin-St Jeor) y reparto de macros según objetivo.
export type Sexo = 'hombre' | 'mujer';
export type Objetivo = 'perder' | 'mantener' | 'ganar';
export const ACTIVIDAD = {
  sedentario: { f: 1.2, label: 'Sedentario: poco o ningún ejercicio' },
  ligero: { f: 1.375, label: 'Ligero: 1-3 entrenos por semana' },
  moderado: { f: 1.55, label: 'Moderado: 3-5 entrenos por semana' },
  alto: { f: 1.725, label: 'Alto: 6-7 entrenos por semana' },
  muy_alto: { f: 1.9, label: 'Muy alto: entreno diario y trabajo físico' },
} as const;
export type Actividad = keyof typeof ACTIVIDAD;

export const OBJETIVO = {
  perder: { ajuste: -0.2, gProtKg: 2.0, label: 'Perder grasa' },
  mantener: { ajuste: 0, gProtKg: 1.6, label: 'Mantener peso' },
  ganar: { ajuste: 0.1, gProtKg: 1.8, label: 'Ganar músculo' },
} as const;

export interface Datos { sexo: Sexo; edad: number; peso: number; altura: number; actividad: Actividad; objetivo: Objetivo }
export interface Resultado { bmr: number; mantenimiento: number; kcal: number; proteina: number; carbs: number; grasa: number }

const r10 = (n: number) => Math.round(n / 10) * 10;

/** Devuelve null si algún dato está fuera de rango razonable (la fórmula no es válida ahí). */
export function calcular(d: Datos): Resultado | null {
  if (!(d.edad >= 15 && d.edad <= 90 && d.peso >= 35 && d.peso <= 250 && d.altura >= 130 && d.altura <= 230)) return null;
  if (!(d.actividad in ACTIVIDAD) || !(d.objetivo in OBJETIVO)) return null;
  const bmr = 10 * d.peso + 6.25 * d.altura - 5 * d.edad + (d.sexo === 'hombre' ? 5 : -161);
  const mantenimiento = bmr * ACTIVIDAD[d.actividad].f;
  const kcal = r10(mantenimiento * (1 + OBJETIVO[d.objetivo].ajuste));
  const proteina = Math.round(d.peso * OBJETIVO[d.objetivo].gProtKg);
  const grasa = Math.round((kcal * 0.25) / 9);
  const carbs = Math.max(0, Math.round((kcal - proteina * 4 - grasa * 9) / 4));
  return { bmr: Math.round(bmr), mantenimiento: r10(mantenimiento), kcal, proteina, carbs, grasa };
}
