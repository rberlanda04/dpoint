// As Cloud Functions guardam cópias de src/ (o deploy só leva a pasta functions/).
// Estes testes garantem que as cópias não se afastaram do app: limite de plano e cerca.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PLANS } from '../src/data/saasData.ts';
import { PLAN_LIMITS } from '../functions/src/planLimits.ts';
import * as geoApp from '../src/utils/geo.ts';
import * as geoServidor from '../functions/src/geo.ts';

test('limites de plano do servidor = limites mostrados no app', () => {
  assert.deepEqual(Object.keys(PLAN_LIMITS).sort(), Object.keys(PLANS).sort());
  for (const [plano, def] of Object.entries(PLANS)) {
    assert.equal(PLAN_LIMITS[plano].limiteFuncionarios, def.limiteFuncionarios, `${plano}: funcionários`);
    assert.equal(PLAN_LIMITS[plano].limiteLocais, def.limiteLocais, `${plano}: obras`);
  }
});

test('cerca: servidor e celular calculam igual', () => {
  const casos: [number, number, number, number, number, number][] = [
    [-25.4284, -49.2733, -25.4284, -49.2733, 50, 0],
    [-25.4284, -49.2733, -25.4290, -49.2733, 50, 0], // ~67 m: fora
    [-25.4284, -49.2733, -25.4290, -49.2733, 50, 20], // com 20 m de precisão: dentro
    [-23.5505, -46.6333, -22.9068, -43.1729, 1000, 0],
  ];
  for (const c of casos) {
    assert.equal(geoServidor.haversineDistance(c[0], c[1], c[2], c[3]), geoApp.haversineDistance(c[0], c[1], c[2], c[3]));
    assert.equal(geoServidor.isWithinRadius(...c), geoApp.isWithinRadius(...c));
  }
  assert.equal(geoServidor.isWithinRadius(-25.4284, -49.2733, -25.4290, -49.2733, 50, 0), false);
  assert.equal(geoServidor.isWithinRadius(-25.4284, -49.2733, -25.4290, -49.2733, 50, 20), true);
});
