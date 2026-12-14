// Custom commands propios de la app (los selectores de Testing Library
// llegan desde @testing-library/cypress, importado abajo).
Cypress.Commands.add('visitarHome', () => {
  cy.visit('/')
  cy.findByRole('heading', { level: 1 }).should('be.visible')
})
