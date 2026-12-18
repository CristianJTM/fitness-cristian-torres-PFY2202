import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { server } from './server.js'

// MSW intercepta fetch en Node con los mismos handlers de la app.
beforeAll(() => {
  server.listen({ onUnhandledRequest: 'warn' })
})

afterEach(() => {
  cleanup()
  // Un test que agregue overrides (server.use) no debe filtrarlos al siguiente.
  server.resetHandlers()
})

afterAll(() => server.close())
