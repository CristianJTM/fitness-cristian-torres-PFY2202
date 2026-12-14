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
 *
 * `reintentar()` también vive acá: si el interruptor está activo basta con
 * limpiar la URL (el hook vuelve a consultar sin `?fail`); si no, se pide de
 * nuevo la lista. Así ningún consumidor necesita conocer el parámetro.
 */
export function EntrenamientosProvider({ children }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const fail = searchParams.get('fail')
  const consulta = useEntrenamientos({ fail })

  const reintentar = () =>
    fail ? setSearchParams({}, { replace: true }) : consulta.refetch()

  return (
    <EntrenamientosContext.Provider value={{ ...consulta, reintentar }}>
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
