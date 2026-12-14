import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import CategoriaBadge, { paletaDeCategoria } from './CategoriaBadge.jsx'

describe('CategoriaBadge', () => {
  it('muestra la categoría con su color', () => {
    const { container } = render(<CategoriaBadge categoria="HIIT" />)

    expect(screen.getByText('HIIT')).toBeInTheDocument()
    expect(container.querySelector('.bg-hiit')).not.toBeNull()
  })

  it('cae en un estilo neutro para una categoría desconocida', () => {
    const { container } = render(<CategoriaBadge categoria="Acrobacia" />)

    expect(screen.getByText('Acrobacia')).toBeInTheDocument()
    expect(container.querySelector('.bg-tinta\\/40')).not.toBeNull()
  })

  it('expone la misma paleta para tarjeta y filtros', () => {
    expect(paletaDeCategoria('Cardio').borde).toBe('border-l-pulso')
    expect(paletaDeCategoria('Fuerza').borde).toBe('border-l-fuerza')
    expect(paletaDeCategoria('Flexibilidad').borde).toBe('border-l-flex')
    expect(paletaDeCategoria('Otra').borde).toBe('border-l-tinta/40')
  })
})
