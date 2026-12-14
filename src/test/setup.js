import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { server } from './server.js'

/**
 * undici (el `fetch` de Node) valida `RequestInit.signal` contra su propio
 * AbortSignal y la señal que crea jsdom no pasa la comprobación: la petición
 * falla ANTES de llegar a MSW. Es una incompatibilidad del entorno de test,
 * no de la app, así que aquí se descarta la señal justo antes de entregarla
 * al fetch de MSW. En el navegador (dev y Cypress) la señal viaja intacta.
 */
function ignorarSenalDeJsdom(recibir) {
  return (recurso, opciones = {}) => {
    if (!opciones.signal) return recibir(recurso, opciones)

    const { signal, ...resto } = opciones
    return recibir(recurso, resto)
  }
}

// MSW intercepta fetch en Node con los mismos handlers de la app.
beforeAll(() => {
  server.listen({ onUnhandledRequest: 'warn' })
  globalThis.fetch = ignorarSenalDeJsdom(globalThis.fetch)
})

afterEach(() => {
  cleanup()
  // Un test que agregue overrides (server.use) no debe filtrarlos al siguiente.
  server.resetHandlers()
  localStorage.clear()
})

afterAll(() => server.close())
