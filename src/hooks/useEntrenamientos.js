import { useCallback, useEffect, useState } from 'react'
import { API_BASE, pedirJson } from '../lib/api.js'

const URL_LISTA = `${API_BASE}entrenamientos`

/**
 * Única puerta de entrada a la lista REST.
 *
 * - `fail` agrega `?fail=<valor>` a la URL (interruptor de error del mock:
 *   permite demostrar el estado de error sin tocar la app).
 * - Al desmontar (o al cambiar de parámetro/intento) se aborta la petición
 *   pendiente para no escribir estado de un componente desmontado.
 */
export function useEntrenamientos({ fail = null } = {}) {
  const [entrenamientos, setEntrenamientos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    const controlador = new AbortController()
    let vigente = true

    setLoading(true)
    setError(null)

    const url = fail ? `${URL_LISTA}?fail=${fail}` : URL_LISTA

    pedirJson(url, { signal: controlador.signal })
      .then((lista) => {
        if (!vigente) return
        setEntrenamientos(lista)
        setLoading(false)
      })
      .catch((fallo) => {
        if (!vigente || fallo?.name === 'AbortError') return
        setEntrenamientos([])
        setError(fallo)
        setLoading(false)
      })

    return () => {
      vigente = false
      controlador.abort()
    }
  }, [fail, intento])

  const refetch = useCallback(() => setIntento((n) => n + 1), [])

  return { entrenamientos, loading, error, refetch }
}
