import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App.jsx'

describe('App', () => {
  it('monta la Home con su ruta raíz', async () => {
    window.history.pushState({}, '', '/')
    render(<App />)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Entrena hoy' }),
    ).toBeInTheDocument()
    expect(await screen.findAllByRole('listitem')).toHaveLength(6)
  })

  it('cae en el 404 para una ruta desconocida', async () => {
    window.history.pushState({}, '', '/ruta-inexistente')
    render(<App />)

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Esa página no existe.',
      }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute(
      'href',
      '/',
    )
  })
})
