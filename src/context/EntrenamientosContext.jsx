import { createContext, useContext } from 'react'
import { useSearchParams } from 'react-router'
import { useEntrenamientos } from '../hooks/useEntrenamientos.js'

const EntrenamientosContext = createContext(null)

/**
 * Una sola consulta REST compartida por toda la app: la Home la lista y el
 * detalle reusa los datos de resumen (título, categoría, duración) en vez de
 * volver a pedirlos por GraphQL.
 *
 * El proveedor lee `?fail=` de la URL para que el interruptor de error del
 * mock funcione igual en el navegador y en Cypress, sin intercepts.
 */
export function EntrenamientosProvider({ children }) {
  const [searchParams] = useSearchParams()
  const consulta = useEntrenamientos({ fail: searchParams.get('fail') })

  return (
    <EntrenamientosContext.Provider value={consulta}>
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
