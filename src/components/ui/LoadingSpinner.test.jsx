import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import LoadingSpinner from './LoadingSpinner.jsx'

describe('LoadingSpinner', () => {
  it('anuncia la carga con un estado accesible', () => {
    render(<LoadingSpinner />)

    expect(
      screen.getByRole('status', { name: 'Cargando entrenamientos' }),
    ).toHaveTextContent('Cargando entrenamientos…')
  })

  it('acepta una etiqueta propia', () => {
    render(<LoadingSpinner etiqueta="Cargando el detalle del entrenamiento" />)

    expect(
      screen.getByRole('status', {
        name: 'Cargando el detalle del entrenamiento',
      }),
    ).toBeInTheDocument()
  })
})
