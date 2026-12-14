import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import EjercicioItem from './EjercicioItem.jsx'

describe('EjercicioItem', () => {
  it('muestra nombre y la combinación series × repeticiones', () => {
    render(<EjercicioItem nombre="Flexiones" series={4} repeticiones={12} />)

    expect(screen.getByText('Flexiones')).toBeInTheDocument()
    expect(screen.getByText('4 × 12')).toBeInTheDocument()
  })

  it('describe la combinación en lenguaje natural para lectores de pantalla', () => {
    render(<EjercicioItem nombre="Plancha" series={8} repeticiones={30} />)

    expect(
      screen.getByLabelText('8 series de 30 repeticiones'),
    ).toHaveTextContent('8 × 30')
  })
})
