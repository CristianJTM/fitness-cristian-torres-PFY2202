describe('Manejo de errores', () => {
  it('muestra el error de la lista REST y se recupera al reintentar', () => {
    cy.visit('/?fail=500')

    cy.findByRole('alert')
      .should('contain', 'No pudimos cargar tus entrenamientos.')
      .and('contain', 'Error del servidor')
    cy.findAllByRole('heading', { level: 2 }).should('not.exist')

    cy.findByRole('button', { name: 'Reintentar' }).click()

    cy.findAllByRole('heading', { level: 2 }).should('have.length', 6)
    cy.findByRole('heading', { level: 1, name: 'Entrena hoy' }).should('exist')
    cy.get('[role="alert"]').should('not.exist')
  })

  it('muestra el error de GraphQL cuando el id no existe y permite volver', () => {
    cy.visit('/entrenamiento/no-existe')

    cy.findByRole('alert')
      .should('contain', 'No pudimos abrir este entrenamiento.')
      .and('contain', 'no-existe')
    cy.findAllByRole('heading', { level: 2 }).should('not.exist')

    cy.findByRole('link', { name: /volver a los entrenamientos/i }).click()

    cy.location('pathname').should('eq', '/')
    cy.findByRole('heading', { level: 1, name: 'Entrena hoy' }).should(
      'be.visible',
    )
  })
})
