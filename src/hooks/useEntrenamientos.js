import { useCallback, useEffect, useState } from 'react'
import { API_BASE, pedirJson } from '../lib/api.js'

const URL_LISTA = `${API_BASE}entrenamientos`

/**
 * Única puerta de entrada a la lista REST.
 *
 * - Al desmontar (o al reintentar) se aborta la petición pendiente para no
 *   escribir estado de un componente desmontado.
 */
export function useEntrenamientos() {
  const [entrenamientos, setEntrenamientos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    const controlador = new AbortController()
    let vigente = true

    setLoading(true)
    setError(null)

    pedirJson(URL_LISTA, { signal: controlador.signal })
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
  }, [intento])

  const refetch = useCallback(() => setIntento((n) => n + 1), [])

  return { entrenamientos, loading, error, refetch }
}
