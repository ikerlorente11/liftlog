// Cambiar fecha y horas de un entreno ya guardado (p. ej. uno que se quedó
// abierto horas o días porque no se paró a tiempo).
import type { Workout } from '../types'

export type RetimeField = 'date' | 'start' | 'end'

const DAY_MS = 86400000

/** Mismo día que `ts`, con la hora y el minuto indicados (segundos a 0). */
function atClock(ts: number, hours: number, minutes: number): number {
  const d = new Date(ts)
  d.setHours(hours, minutes, 0, 0)
  return d.getTime()
}

/** Primer instante posterior a `start` con la hora de reloj indicada: el fin
 *  siempre cae dentro de las 24 h siguientes al inicio (un entreno que pasa de
 *  medianoche acaba al día siguiente). */
function nextClock(start: number, hours: number, minutes: number): number {
  let end = atClock(start, hours, minutes)
  if (end <= start) end += DAY_MS
  return end
}

/** Devuelve inicio, fin y duración nuevos al elegir `selected` en el campo dado:
 *  - date: mueve el entreno entero a ese día (mismas horas y duración).
 *  - start / end: cambia esa hora y recalcula la duración. */
export function retime(w: Pick<Workout, 'startedAt' | 'endedAt' | 'durationS'>, field: RetimeField, selected: Date):
  Pick<Workout, 'startedAt' | 'endedAt' | 'durationS'> {
  let { startedAt, endedAt } = w
  if (field === 'date') {
    const s = new Date(startedAt)
    const moved = new Date(selected)
    moved.setHours(s.getHours(), s.getMinutes(), s.getSeconds(), s.getMilliseconds())
    const delta = moved.getTime() - startedAt
    startedAt += delta
    endedAt += delta
  } else {
    const end = new Date(endedAt)
    if (field === 'start') startedAt = atClock(startedAt, selected.getHours(), selected.getMinutes())
    const endH = field === 'end' ? selected.getHours() : end.getHours()
    const endM = field === 'end' ? selected.getMinutes() : end.getMinutes()
    endedAt = nextClock(startedAt, endH, endM)
  }
  return { startedAt, endedAt, durationS: Math.round((endedAt - startedAt) / 1000) }
}
