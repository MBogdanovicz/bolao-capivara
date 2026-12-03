// The pool after the competition is over: when it ended, who won and how the
// podium is laid out.

import type { MatchStatus } from './matches.ts'

// Same rule the database uses to answer the automatic bonus questions
// (seasons_to_resolve): every match finished or cancelled, at least one played.
// Returns the kickoff of the last match played, or null while the season runs.
export function seasonEndedAt(matches: { status: MatchStatus; kickoff_at: string }[]): string | null {
  if (matches.some((m) => m.status !== 'finished' && m.status !== 'cancelled')) return null
  const played = matches.filter((m) => m.status === 'finished').map((m) => m.kickoff_at).sort()
  return played.at(-1) ?? null
}

type Positioned = { position: number }

// Everyone tied in first place.
export function champions<T extends Positioned>(rows: T[]): T[] {
  return rows.filter((r) => r.position === 1)
}

// The first three of the ranking in podium order: 2nd, 1st, 3rd. Missing
// places (fewer than three members) are left out.
export function podium<T extends Positioned>(rows: T[]): { row: T; step: 1 | 2 | 3 }[] {
  const top = rows.slice(0, 3)
  const order = [1, 0, 2].filter((i) => i < top.length)
  return order.map((i) => ({ row: top[i], step: (i + 1) as 1 | 2 | 3 }))
}

// "Ana", "Ana e Bia", "Ana, Bia e Caio".
export function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? ''
  return `${names.slice(0, -1).join(', ')} e ${names.at(-1)}`
}

const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']

// "2 de dezembro", in Brasília time (the competitions the app covers end at night there).
export function endedOnLabel(iso: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', day: 'numeric', month: 'numeric' }).formatToParts(new Date(iso))
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value)
  return `${get('day')} de ${MONTHS[get('month') - 1]}`
}
