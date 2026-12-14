import { setupServer } from 'msw/node'
import { crearHandlers } from '../mocks/handlers.js'

/**
 * Servidor MSW para Node: MISMA fuente de handlers que el navegador, pero sin
 * los 1000 ms de latencia (los tests no deben esperar la demo).
 */
export const handlers = crearHandlers({ delayMs: 0 })

export const server = setupServer(...handlers)
