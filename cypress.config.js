import { defineConfig } from 'cypress'

export default defineConfig({
  e2e: {
    // Puerto fijo: npm run dev:e2e usa --strictPort para que nunca cambie
    baseUrl: 'http://localhost:5174',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    viewportWidth: 1280,
    viewportHeight: 900,
    video: false,
    // Los handlers de MSW simulan delay(1000): damos margen real
    defaultCommandTimeout: 6000,
    requestTimeout: 10000,
    responseTimeout: 10000,
    retries: { runMode: 0, openMode: 0 },
  },
})
