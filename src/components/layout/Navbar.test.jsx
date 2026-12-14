import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import Navbar from './Navbar.jsx'

function renderizar(ruta = '/') {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Navbar />
    </MemoryRouter>,
  )
}

describe('Navbar', () => {
  it('lleva a la Home desde la marca y desde el enlace de navegación', () => {
    renderizar()

    const marca = screen.getByRole('link', { name: 'Fitness Tracker' })
    const navegacion = screen.getByRole('link', { name: 'Entrenamientos' })

    expect(marca).toHaveAttribute('href', '/')
    expect(navegacion).toHaveAttribute('href', '/')
  })

  it('marca el enlace activo con aria-current', () => {
    renderizar('/')

    expect(
      screen.getByRole('link', { name: 'Entrenamientos' }),
    ).toHaveAttribute('aria-current', 'page')
  })

  it('deja el enlace inactivo en las demás rutas', () => {
    renderizar('/entrenamiento/hiit-express')

    expect(
      screen.getByRole('link', { name: 'Entrenamientos' }),
    ).not.toHaveAttribute('aria-current')
  })
})
