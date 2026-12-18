import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import Home from './Home.jsx'
import { entrenamientos as catalogo } from '../mocks/catalogo.js'
import { server } from '../test/server.js'
import { renderWithProviders } from '../test/utils.jsx'

const TOTAL = catalogo.length
const TEXTO_TOTAL = new RegExp(`${TOTAL} sesiones en el catálogo`)

const titulosDeTarjetas = () =>
  screen
    .queryAllByRole('listitem')
    .map((item) => within(item).getByRole('heading').textContent)

describe('Home', () => {
  it('pasa de loading a la lista de entrenamientos del contrato REST', async () => {
    renderWithProviders(<Home />)

    expect(
      screen.getByRole('status', { name: 'Cargando entrenamientos' }),
    ).toBeInTheDocument()

    expect(await screen.findAllByRole('heading', { level: 2 })).toHaveLength(
      TOTAL,
    )
    expect(screen.getByText(TEXTO_TOTAL)).toBeInTheDocument()
    expect(titulosDeTarjetas()).toContain('HIIT express')
  })

  it('muestra el error del servidor', async () => {
    server.use(
      http.get('*/api/entrenamientos', () =>
        HttpResponse.json({ error: 'Error del servidor' }, { status: 500 }),
      ),
    )

    renderWithProviders(<Home />)

    const alerta = await screen.findByRole('alert')

    expect(alerta).toHaveTextContent('No pudimos cargar tus entrenamientos.')
    expect(alerta).toHaveTextContent('Error del servidor')
    expect(screen.queryAllByRole('listitem')).toHaveLength(0)
  })

  it('se recupera al reintentar: vuelve a pedir la lista', async () => {
    server.use(
      http.get('*/api/entrenamientos', () =>
        HttpResponse.json({ error: 'Error del servidor' }, { status: 500 }),
      ),
    )

    const usuario = userEvent.setup()
    renderWithProviders(<Home />)

    await screen.findByRole('alert')
    server.resetHandlers()
    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText(TEXTO_TOTAL)).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(titulosDeTarjetas()).toHaveLength(TOTAL)
  })

  it('filtra por categoría y marca el chip activo', async () => {
    const usuario = userEvent.setup()
    renderWithProviders(<Home />)

    await screen.findAllByRole('heading', { level: 2 })
    await usuario.click(screen.getByRole('button', { name: 'Cardio' }))

    expect(titulosDeTarjetas()).toEqual([
      'Cardio intenso en casa',
      'Ciclismo virtual',
    ])
    expect(screen.queryByText('HIIT express')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cardio' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: 'Todas' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('vuelve al catálogo completo con el filtro «Todas»', async () => {
    const usuario = userEvent.setup()
    renderWithProviders(<Home />)

    await screen.findAllByRole('heading', { level: 2 })

    await usuario.click(screen.getByRole('button', { name: 'Fuerza' }))
    expect(titulosDeTarjetas()).toHaveLength(2)

    await usuario.click(screen.getByRole('button', { name: 'Todas' }))
    expect(titulosDeTarjetas()).toHaveLength(TOTAL)
  })

  it('enlaza cada tarjeta al detalle por id', async () => {
    renderWithProviders(<Home />)

    const enlace = await screen.findByRole('link', {
      name: /cardio intenso en casa/i,
    })

    expect(enlace).toHaveAttribute('href', '/entrenamiento/cardio-intenso')
  })
})
