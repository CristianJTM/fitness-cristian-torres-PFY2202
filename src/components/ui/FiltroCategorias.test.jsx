import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import FiltroCategorias, { TODAS } from './FiltroCategorias.jsx'
import { CATEGORIAS } from '../../mocks/catalogo.js'

describe('FiltroCategorias', () => {
  it('lista «Todas» más cada categoría del catálogo', () => {
    render(<FiltroCategorias categoria={TODAS} onCambiar={vi.fn()} />)

    expect(screen.getAllByRole('button')).toHaveLength(CATEGORIAS.length + 1)
    expect(screen.getByRole('button', { name: TODAS })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: 'HIIT' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('avisa qué categoría eligió el usuario', async () => {
    const usuario = userEvent.setup()
    const onCambiar = vi.fn()

    render(<FiltroCategorias categoria={TODAS} onCambiar={onCambiar} />)
    await usuario.click(screen.getByRole('button', { name: 'Fuerza' }))

    expect(onCambiar).toHaveBeenCalledWith('Fuerza')
  })

  it('marca como activo el chip de la categoría recibida', () => {
    render(<FiltroCategorias categoria="Cardio" onCambiar={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Cardio' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: TODAS })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })
})
