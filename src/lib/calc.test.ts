// Ejecutar: node --test src/lib/calc.test.ts (Node 24 ejecuta TypeScript sin compilar).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcular } from './calc.ts';

test('hombre 30 años, 80 kg, 180 cm, moderado, mantener', () => {
  // BMR = 800 + 1125 - 150 + 5 = 1780; ×1.55 = 2759 → 2760
  assert.deepEqual(calcular({ sexo: 'hombre', edad: 30, peso: 80, altura: 180, actividad: 'moderado', objetivo: 'mantener' }), {
    bmr: 1780, mantenimiento: 2760, kcal: 2760, proteina: 128, grasa: 77, carbs: 389,
  });
});

test('mujer que quiere perder grasa: déficit del 20 % y 2 g/kg de proteína', () => {
  // BMR = 620 + 1031.25 - 160 - 161 = 1330.25; ×1.375 = 1829 → 1830; ×0.8 = 1463 → 1460
  const r = calcular({ sexo: 'mujer', edad: 32, peso: 62, altura: 165, actividad: 'ligero', objetivo: 'perder' })!;
  assert.equal(r.mantenimiento, 1830);
  assert.equal(r.kcal, 1460);
  assert.equal(r.proteina, 124);
  assert.ok(r.carbs * 4 + r.proteina * 4 + r.grasa * 9 - r.kcal < 10, 'los macros suman las kcal objetivo');
});

test('datos fuera de rango devuelven null', () => {
  assert.equal(calcular({ sexo: 'hombre', edad: 10, peso: 80, altura: 180, actividad: 'moderado', objetivo: 'mantener' }), null);
  assert.equal(calcular({ sexo: 'mujer', edad: 30, peso: Number.NaN, altura: 170, actividad: 'ligero', objetivo: 'ganar' }), null);
});
