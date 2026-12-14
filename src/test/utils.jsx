import { ApolloProvider } from '@apollo/client'
import { render } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { EntrenamientosProvider } from '../context/EntrenamientosContext.jsx'
import { crearApolloClient } from '../lib/apolloClient.js'

/** Monta un componente que sólo necesita Router (sin Apollo ni Provider). */
export function renderConRuta(ui, { route = '/' } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>,
  )
}

/**
 * Monta un componente con Router + Apollo + Provider en memoria.
 * Cada render usa un cliente Apollo NUEVO: sin caché heredada entre tests.
 *
 * - `route`: URL inicial (acepta querystring, p. ej. '/?fail=500').
 * - `path`: patrón de ruta a montar (p. ej. '/entrenamiento/:id').
 */
export function renderWithProviders(ui, { route = '/', path = '*', client } = {}) {
  const apolloClient = client ?? crearApolloClient()

  const utilidades = render(
    <ApolloProvider client={apolloClient}>
      <MemoryRouter initialEntries={[route]}>
        <EntrenamientosProvider>
          <Routes>
            <Route path={path} element={ui} />
          </Routes>
        </EntrenamientosProvider>
      </MemoryRouter>
    </ApolloProvider>,
  )

  return { ...utilidades, apolloClient }
}
