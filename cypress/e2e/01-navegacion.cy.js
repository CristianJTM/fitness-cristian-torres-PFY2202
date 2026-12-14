describe('Navegación completa: lista → detalle → vuelta → 404', () => {
  it('recorre la lista, abre el detalle y cierra el flujo en el 404', () => {
    cy.visitarHome()
    cy.findAllByRole('heading', { level: 2 }).should('have.length', 6)

    cy.findByRole('link', { name: /cardio intenso en casa/i }).click()

    cy.location('pathname').should('eq', '/entrenamiento/cardio-intenso')
    cy.findByRole('heading', {
      level: 1,
      name: 'Cardio intenso en casa',
    }).should('be.visible')
    cy.findByRole('heading', { level: 2, name: 'Ejercicios' }).should(
      'be.visible',
    )

    cy.findByRole('link', { name: /volver a los entrenamientos/i }).click()

    cy.location('pathname').should('eq', '/')
    cy.findByRole('heading', { level: 1, name: 'Entrena hoy' }).should(
      'be.visible',
    )

    cy.visit('/ruta-inexistente')
    cy.findByRole('heading', {
      level: 1,
      name: 'Esa página no existe.',
    }).should('be.visible')

    cy.findByRole('link', { name: 'Volver al inicio' }).click()
    cy.findByRole('heading', { level: 1, name: 'Entrena hoy' }).should(
      'be.visible',
    )
  })
})
