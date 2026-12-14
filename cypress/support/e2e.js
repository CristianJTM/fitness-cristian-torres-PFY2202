import '@testing-library/cypress/add-commands'
import './commands'

// La app no persiste sesión hoy, pero dejamos el estado limpio entre tests
// para que un spec futuro no dependa del orden de ejecución.
beforeEach(() => {
  cy.clearLocalStorage()
})
