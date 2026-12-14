// @testing-library/cypress v10 ya no expone queryBy*: para "no debe existir"
// se compara el listado exacto de títulos con findAllByRole.
const titulosDeTarjetas = () =>
  cy.findAllByRole('heading', { level: 2 }).then(($tarjetas) =>
    [...$tarjetas].map((tarjeta) => tarjeta.textContent.trim()),
  )

describe('Filtro por categoría', () => {
  beforeEach(() => {
    cy.visitarHome()
    cy.findAllByRole('heading', { level: 2 }).should('have.length', 6)
  })

  it('filtra por Cardio y vuelve al catálogo completo', () => {
    cy.findByRole('button', { name: 'Cardio' })
      .click()
      .should('have.attr', 'aria-pressed', 'true')

    titulosDeTarjetas().should('deep.equal', [
      'Cardio intenso en casa',
      'Ciclismo virtual',
    ])

    cy.findByRole('button', { name: 'Todas' })
      .click()
      .should('have.attr', 'aria-pressed', 'true')

    cy.findAllByRole('heading', { level: 2 }).should('have.length', 6)
  })

  it('abre el detalle correcto desde una tarjeta filtrada y regresa', () => {
    cy.findByRole('button', { name: 'Fuerza' }).click()

    titulosDeTarjetas().should('deep.equal', [
      'Pecho y espalda con mancuernas',
      'Pierna y glúteo',
    ])

    cy.findByRole('link', { name: /pierna y glúteo/i }).click()

    cy.location('pathname').should('eq', '/entrenamiento/pierna-gluteo')
    cy.findByRole('heading', { level: 1, name: 'Pierna y glúteo' }).should(
      'be.visible',
    )
    cy.findByText('310').should('be.visible')
    cy.contains('li', 'Sentadillas').should('contain', '4 × 15')

    cy.findByRole('link', { name: /volver a los entrenamientos/i }).click()

    // Al volver, la Home se remonta sin filtro aplicado.
    cy.findAllByRole('heading', { level: 2 }).should('have.length', 6)
  })
})
