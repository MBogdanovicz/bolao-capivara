import assert from 'node:assert/strict'
import { test } from 'node:test'
import { champions, endedOnLabel, joinNames, podium, seasonEndedAt } from './finale.ts'

test('season ends when every match is finished or cancelled', () => {
  assert.equal(seasonEndedAt([
    { status: 'finished', kickoff_at: '2026-12-02T22:00:00Z' },
    { status: 'cancelled', kickoff_at: '2026-12-05T22:00:00Z' },
    { status: 'finished', kickoff_at: '2026-11-30T19:00:00Z' },
  ]), '2026-12-02T22:00:00Z')
})

test('season is still running with a match left, postponed included', () => {
  assert.equal(seasonEndedAt([
    { status: 'finished', kickoff_at: '2026-12-02T22:00:00Z' },
    { status: 'postponed', kickoff_at: '2026-12-01T22:00:00Z' },
  ]), null)
  assert.equal(seasonEndedAt([{ status: 'in_play', kickoff_at: '2026-12-02T22:00:00Z' }]), null)
})

test('season without matches has not ended', () => {
  assert.equal(seasonEndedAt([]), null)
  assert.equal(seasonEndedAt([{ status: 'cancelled', kickoff_at: '2026-12-02T22:00:00Z' }]), null)
})

test('champions are everyone tied in first', () => {
  const rows = [{ id: 'a', position: 1 }, { id: 'b', position: 1 }, { id: 'c', position: 3 }]
  assert.deepEqual(champions(rows).map((r) => r.id), ['a', 'b'])
})

test('podium order is 2nd, 1st, 3rd', () => {
  const rows = [{ id: 'a', position: 1 }, { id: 'b', position: 2 }, { id: 'c', position: 3 }, { id: 'd', position: 4 }]
  assert.deepEqual(podium(rows).map((p) => [p.row.id, p.step]), [['b', 2], ['a', 1], ['c', 3]])
  assert.deepEqual(podium(rows.slice(0, 2)).map((p) => p.row.id), ['b', 'a'])
  assert.deepEqual(podium(rows.slice(0, 1)).map((p) => p.row.id), ['a'])
})

test('names are joined in Portuguese', () => {
  assert.equal(joinNames(['Ana']), 'Ana')
  assert.equal(joinNames(['Ana', 'Bia']), 'Ana e Bia')
  assert.equal(joinNames(['Ana', 'Bia', 'Caio']), 'Ana, Bia e Caio')
})

test('end date is shown in Brasília time', () => {
  assert.equal(endedOnLabel('2026-12-03T00:30:00Z'), '2 de dezembro')
  assert.equal(endedOnLabel('2026-12-03T12:00:00Z'), '3 de dezembro')
})
