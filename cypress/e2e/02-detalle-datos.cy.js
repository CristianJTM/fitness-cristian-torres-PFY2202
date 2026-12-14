// Los valores deben coincidir con src/mocks/catalogo.js: es la fuente única.
const EJERCICIOS_HIIT = [
  ['Tabata de sentadillas', '8 × 20'],
  ['Plancha', '8 × 30'],
  ['Escaladores', '6 × 24'],
  ['Burpees explosivos', '4 × 10'],
]

describe('Detalle de un entrenamiento con datos exactos', () => {
  it('muestra el resumen del entrenamiento pedido', () => {
    cy.visit('/entrenamiento/hiit-express')

    cy.findByRole('heading', { level: 1, name: 'HIIT express' }).should(
      'be.visible',
    )
    cy.findByText('HIIT').should('be.visible')
    cy.findByText('15 min').should('be.visible')
    cy.findByText('260').should('be.visible')
    cy.findByText('kcal quemadas').should('be.visible')
  })

  it('lista cada ejercicio con sus series y repeticiones', () => {
    cy.visit('/entrenamiento/hiit-express')

    cy.findByRole('heading', { level: 1, name: 'HIIT express' })

    EJERCICIOS_HIIT.forEach(([nombre, dosis]) => {
      cy.contains('li', nombre).should('contain', dosis)
    })

    // La dosis también se anuncia en lenguaje natural.
    cy.findByLabelText('8 series de 30 repeticiones').should('exist')
  })
})
