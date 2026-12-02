import { describe, expect, it } from 'vitest'
import { retime } from './retime'

const at = (y: number, mo: number, d: number, h: number, mi: number) => new Date(y, mo - 1, d, h, mi).getTime()
// Caso real: skills del sábado 28/11/2026 abierto hasta el lunes 30/11 a las 6:08.
const open = { startedAt: at(2026, 11, 28, 11, 43), endedAt: at(2026, 11, 30, 6, 8), durationS: 152692 }

describe('retime', () => {
  it('cambiar la hora de fin la lleva al mismo día del inicio y recalcula la duración', () => {
    const r = retime(open, 'end', new Date(2026, 0, 1, 13, 28))
    expect(r.startedAt).toBe(open.startedAt)
    expect(r.endedAt).toBe(at(2026, 11, 28, 13, 28))
    expect(r.durationS).toBe(105 * 60)
  })

  it('un fin anterior al inicio pasa al día siguiente (entreno que cruza medianoche)', () => {
    const w = { startedAt: at(2026, 12, 1, 23, 30), endedAt: at(2026, 12, 2, 0, 15), durationS: 2700 }
    const r = retime(w, 'end', new Date(2026, 0, 1, 0, 40))
    expect(r.endedAt).toBe(at(2026, 12, 2, 0, 40))
    expect(r.durationS).toBe(70 * 60)
  })

  it('cambiar el inicio conserva la hora de fin', () => {
    const w = { startedAt: at(2026, 12, 2, 6, 7), endedAt: at(2026, 12, 2, 7, 10), durationS: 3780 }
    const r = retime(w, 'start', new Date(2026, 0, 1, 6, 30))
    expect(r.startedAt).toBe(at(2026, 12, 2, 6, 30))
    expect(r.endedAt).toBe(at(2026, 12, 2, 7, 10))
    expect(r.durationS).toBe(40 * 60)
  })

  it('cambiar la fecha mueve el entreno entero con sus horas', () => {
    const w = { startedAt: at(2026, 11, 28, 11, 43), endedAt: at(2026, 11, 28, 13, 28), durationS: 6300 }
    const r = retime(w, 'date', new Date(2026, 10, 27, 0, 0))
    expect(r.startedAt).toBe(at(2026, 11, 27, 11, 43))
    expect(r.endedAt).toBe(at(2026, 11, 27, 13, 28))
    expect(r.durationS).toBe(6300)
  })
})
