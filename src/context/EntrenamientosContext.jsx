import { createContext, useContext } from 'react'
import { useEntrenamientos } from '../hooks/useEntrenamientos.js'

const EntrenamientosContext = createContext(null)

/**
 * Una sola consulta REST compartida por toda la app: la Home la lista y el
 * detalle reusa los datos de resumen (título, categoría, duración) en vez de
 * volver a pedirlos por GraphQL.
 *
 * `reintentar()` es el nombre de dominio de `refetch`: los consumidores no
 * necesitan conocer detalles de cómo se vuelve a pedir la lista.
 */
export function EntrenamientosProvider({ children }) {
  const consulta = useEntrenamientos()
  const valor = { ...consulta, reintentar: consulta.refetch }

  return (
    <EntrenamientosContext.Provider value={valor}>
      {children}
    </EntrenamientosContext.Provider>
  )
}

export function useEntrenamientosContext() {
  const contexto = useContext(EntrenamientosContext)

  if (!contexto) {
    throw new Error(
      'useEntrenamientosContext debe usarse dentro de <EntrenamientosProvider>.',
    )
  }

  return contexto
}
