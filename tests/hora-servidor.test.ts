// Testes unitários (sem emulador): `npm test` — node --test com remoção de tipos nativa.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { divergenciaMinutos, paraIso, situacaoHora, LIMITE_DIVERGENCIA_MIN } from '../src/utils/horaServidor.ts';

test('paraIso aceita Timestamp do Firestore, Date e string', () => {
  const d = new Date('2026-11-26T11:00:00.000Z');
  assert.equal(paraIso({ toDate: () => d }), d.toISOString());
  assert.equal(paraIso(d), d.toISOString());
  assert.equal(paraIso('2026-11-26T11:00:00.000Z'), '2026-11-26T11:00:00.000Z');
  assert.equal(paraIso(undefined), '');
  assert.equal(paraIso(null), '');
  assert.equal(paraIso({}), '');
  assert.equal(paraIso(new Date('x')), '');
});

test('divergenciaMinutos = servidor − aparelho, null sem as duas horas', () => {
  assert.equal(divergenciaMinutos('2026-11-26T08:00:00Z', '2026-11-26T08:00:20Z'), 0);
  assert.equal(divergenciaMinutos('2026-11-26T08:00:00Z', '2026-11-26T08:30:00Z'), 30);
  assert.equal(divergenciaMinutos('2026-11-26T08:30:00Z', '2026-11-26T08:00:00Z'), -30);
  assert.equal(divergenciaMinutos('2026-11-26T08:00:00Z', ''), null);
  assert.equal(divergenciaMinutos('', '2026-11-26T08:00:00Z'), null);
  assert.equal(divergenciaMinutos('lixo', '2026-11-26T08:00:00Z'), null);
});

test('situacaoHora: registro normal fica ok', () => {
  assert.equal(situacaoHora({ data_hora: '2026-11-26T08:00:00Z', recebido_em: '2026-11-26T08:00:03Z' }), 'ok');
  const noLimite = new Date(Date.parse('2026-11-26T08:00:00Z') + LIMITE_DIVERGENCIA_MIN * 60000).toISOString();
  assert.equal(situacaoHora({ data_hora: '2026-11-26T08:00:00Z', recebido_em: noLimite }), 'ok');
});

test('situacaoHora: relógio atrasado (hora "voltada") é divergente', () => {
  // trabalhador chega 9h, atrasa o celular para 7h e marca: servidor recebe às 9h
  assert.equal(situacaoHora({ data_hora: '2026-11-26T07:00:00Z', recebido_em: '2026-11-26T09:00:00Z' }), 'divergente');
});

test('situacaoHora: relógio adiantado é divergente mesmo vindo da fila offline', () => {
  assert.equal(situacaoHora({ data_hora: '2026-11-26T18:00:00Z', recebido_em: '2026-11-26T16:00:00Z' }), 'divergente');
  assert.equal(situacaoHora({ data_hora: '2026-11-26T18:00:00Z', recebido_em: '2026-11-26T16:00:00Z', enviado_offline: true }), 'divergente');
});

test('situacaoHora: envio atrasado pela fila offline vira "offline", não divergente', () => {
  assert.equal(situacaoHora({ data_hora: '2026-11-26T07:00:00Z', recebido_em: '2026-11-26T12:00:00Z', enviado_offline: true }), 'offline');
});

test('situacaoHora: registros antigos sem hora do servidor', () => {
  assert.equal(situacaoHora({ data_hora: '2026-10-04T08:00:00Z' }), 'sem_hora_servidor');
});
