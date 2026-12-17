// Línea de progreso fluida para las barras de temporizador (descanso y series de tiempo)
// y un tick alineado al segundo para el número.
//
// La línea no depende de los re-render de React: Reanimated anima el ancho en el hilo
// de UI desde la fracción actual hasta 0 en lo que queda de cuenta atrás, así baja
// continua en vez de a saltos de un segundo. Cuando cambia endsAt/totalS (±15 s) se
// recoloca y vuelve a arrancar.
import { useEffect, useState } from 'react'
import { StyleSheet } from 'react-native'
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'

function fraction(endsAt: number, totalS: number): number {
  if (totalS <= 0) return 0
  return Math.min(1, Math.max(0, (endsAt - Date.now()) / (totalS * 1000)))
}

export function CountdownProgress({ endsAt, totalS, color }: { endsAt: number; totalS: number; color: string }) {
  const p = useSharedValue(fraction(endsAt, totalS))
  useEffect(() => {
    cancelAnimation(p)
    p.value = fraction(endsAt, totalS)
    const ms = Math.max(0, endsAt - Date.now())
    if (ms > 0) p.value = withTiming(0, { duration: ms, easing: Easing.linear })
    return () => cancelAnimation(p)
  }, [endsAt, totalS, p])
  const style = useAnimatedStyle(() => ({ width: `${p.value * 100}%` }))
  return <Animated.View style={[styles.progress, { backgroundColor: color }, style]} />
}

/** Re-renderiza justo cuando cambia el segundo mostrado. `anchor` es el instante
 * respecto al que se cuentan los segundos (endsAt en cuenta atrás, startedAt en
 * cronómetro); null = parado. Así el número avanza a ritmo regular de 1 s, sin el
 * desfase variable de un intervalo fijo. */
export function useSecondTick(anchor: number | null) {
  const [, tick] = useState(0)
  useEffect(() => {
    if (anchor == null) return
    let t: ReturnType<typeof setTimeout>
    const schedule = () => {
      const ms = (((anchor - Date.now()) % 1000) + 1000) % 1000
      t = setTimeout(() => { tick((x) => x + 1); schedule() }, ms + 15)
    }
    schedule()
    return () => clearTimeout(t)
  }, [anchor])
}

const styles = StyleSheet.create({
  progress: { position: 'absolute', left: 0, top: 0, height: 3 },
})
