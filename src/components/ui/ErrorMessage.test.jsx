import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import ErrorMessage from './ErrorMessage.jsx'

describe('ErrorMessage', () => {
  it('se anuncia como alerta con título y detalle', () => {
    render(
      <ErrorMessage
        titulo="No pudimos cargar tus entrenamientos."
        mensaje="Error del servidor"
      />,
    )

    const alerta = screen.getByRole('alert')
    expect(alerta).toHaveTextContent('No pudimos cargar tus entrenamientos.')
    expect(alerta).toHaveTextContent('Error del servidor')
  })

  it('no muestra botón si no hay reintento disponible', () => {
    render(<ErrorMessage mensaje="Algo pasó" />)

    expect(
      screen.queryByRole('button', { name: 'Reintentar' }),
    ).not.toBeInTheDocument()
  })

  it('dispara el reintento al hacer clic', async () => {
    const reintentar = vi.fn()
    const usuario = userEvent.setup()

    render(<ErrorMessage onRetry={reintentar} />)
    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(reintentar).toHaveBeenCalledTimes(1)
  })
})
