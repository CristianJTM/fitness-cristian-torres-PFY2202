import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import EntrenamientoCard from './EntrenamientoCard.jsx'
import { entrenamientos } from '../../mocks/catalogo.js'
import { renderConRuta } from '../../test/utils.jsx'

const [cardio] = entrenamientos

function renderizar(entrenamiento = cardio) {
  return renderConRuta(<EntrenamientoCard entrenamiento={entrenamiento} />)
}

describe('EntrenamientoCard', () => {
  it('muestra título, duración y categoría del entrenamiento', () => {
    const { container } = renderizar()

    expect(
      screen.getByRole('heading', { name: 'Cardio intenso en casa' }),
    ).toBeInTheDocument()
    expect(screen.getByText('25')).toBeInTheDocument()
    expect(screen.getByText('min')).toBeInTheDocument()
    expect(screen.getByText('Cardio')).toBeInTheDocument()
    // Regla izquierda con el color de la categoría
    expect(container.querySelector('.border-l-pulso')).not.toBeNull()
  })

  it('enlaza al detalle del entrenamiento por id', () => {
    renderizar()

    expect(
      screen.getByRole('link', { name: /cardio intenso en casa/i }),
    ).toHaveAttribute('href', '/entrenamiento/cardio-intenso')
  })

  it('respeta la categoría en el color de la regla', () => {
    const { container } = renderizar(entrenamientos[4]) // Yoga matinal

    expect(container.querySelector('.border-l-flex')).not.toBeNull()
  })
})
