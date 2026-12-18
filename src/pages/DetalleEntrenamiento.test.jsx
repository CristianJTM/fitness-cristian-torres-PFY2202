import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, graphql, http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import DetalleEntrenamiento from './DetalleEntrenamiento.jsx'
import { entrenamientos } from '../mocks/catalogo.js'
import { server } from '../test/server.js'
import { renderWithProviders } from '../test/utils.jsx'

function renderDetalle(id) {
  return renderWithProviders(<DetalleEntrenamiento />, {
    route: `/entrenamiento/${id}`,
    path: '/entrenamiento/:id',
  })
}

describe('DetalleEntrenamiento', () => {
  it('pasa de loading a los ejercicios y calorías del entrenamiento', async () => {
    renderDetalle('hiit-express')

    expect(
      screen.getByRole('status', {
        name: 'Cargando el detalle del entrenamiento',
      }),
    ).toBeInTheDocument()

    const titulo = await screen.findByRole('heading', {
      level: 1,
      name: 'HIIT express',
    })
    expect(titulo).toBeInTheDocument()
    expect(screen.getByText('HIIT')).toBeInTheDocument()
    expect(screen.getByText('15 min')).toBeInTheDocument()
    expect(screen.getByText('260')).toBeInTheDocument()
    expect(screen.getByText('kcal quemadas')).toBeInTheDocument()
  })

  it('muestra cada ejercicio con sus series y repeticiones exactas', async () => {
    renderDetalle('pecho-espalda')

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Pecho y espalda con mancuernas',
      }),
    ).toBeInTheDocument()

    const ejercicios = screen.getAllByRole('listitem')
    expect(ejercicios).toHaveLength(4)

    expect(screen.getByText('Flexiones')).toBeInTheDocument()
    expect(screen.getByText('4 × 12')).toBeInTheDocument()
    expect(screen.getByText('Remo con mancuerna')).toBeInTheDocument()
    expect(screen.getByText('4 × 10')).toBeInTheDocument()
    expect(screen.getByText('280')).toBeInTheDocument()
  })

  it('muestra el error de GraphQL cuando el id no existe', async () => {
    renderDetalle('no-existe')

    const alerta = await screen.findByRole('alert')

    expect(alerta).toHaveTextContent('No pudimos abrir este entrenamiento.')
    expect(alerta).toHaveTextContent(/no existe un entrenamiento con el id/i)
    expect(
      screen.queryByRole('heading', { level: 2, name: 'Ejercicios' }),
    ).not.toBeInTheDocument()
  })

  it('se recupera al reintentar cuando el detalle falla', async () => {
    server.use(
      graphql.query('DetalleEntrenamiento', () =>
        HttpResponse.json(
          { errors: [{ message: 'El servicio de detalle falló.' }] },
          { status: 500 },
        ),
      ),
    )

    const usuario = userEvent.setup()
    renderDetalle('pecho-espalda')

    await screen.findByRole('alert')

    server.resetHandlers()
    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Pecho y espalda con mancuernas',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('280')).toBeInTheDocument()
  })

  it('usa el id como título si el resumen REST no trae ese entrenamiento', async () => {
    server.use(
      graphql.query('DetalleEntrenamiento', ({ variables }) =>
        HttpResponse.json({
          data: {
            entrenamiento: {
              id: variables.id,
              ejercicios: [
                { nombre: 'Burpee', repeticiones: 10, series: 4 },
              ],
              caloriasQuemadas: 99,
            },
          },
        }),
      ),
    )

    renderDetalle('fuera-de-catalogo')

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'fuera-de-catalogo',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('99')).toBeInTheDocument()
    // Sin resumen REST no hay badge de categoría ni duración.
    expect(screen.queryByText('Cardio')).not.toBeInTheDocument()
    expect(screen.queryByText(/min$/)).not.toBeInTheDocument()
  })

  it('ofrece la vuelta a la lista', async () => {
    renderDetalle('yoga-matinal')

    await screen.findByRole('heading', { level: 1, name: 'Yoga matinal' })

    expect(
      screen.getByRole('link', { name: /volver a los entrenamientos/i }),
    ).toHaveAttribute('href', '/')
  })

  it('muestra el error de la lista REST y se recupera al reintentar', async () => {
    server.use(
      http.get('*/api/entrenamientos', () =>
        HttpResponse.json({ error: 'Error del servidor' }, { status: 500 }),
      ),
    )

    const usuario = userEvent.setup()
    renderDetalle('hiit-express')

    const alerta = await screen.findByRole('alert')
    expect(alerta).toHaveTextContent('No pudimos cargar este entrenamiento.')
    expect(alerta).toHaveTextContent('Error del servidor')

    server.resetHandlers()
    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'HIIT express' }),
    ).toBeInTheDocument()
    expect(screen.getByText('260')).toBeInTheDocument()
  })

  it('traduce un error de red de GraphQL a un mensaje amigable', async () => {
    server.use(graphql.query('DetalleEntrenamiento', () => HttpResponse.error()))

    renderDetalle('hiit-express')

    const alerta = await screen.findByRole('alert')
    expect(alerta).toHaveTextContent('No pudimos conectar con el servidor')
    expect(alerta).not.toHaveTextContent('Failed to fetch')
  })

  it('no muestra el id crudo como título mientras carga la lista REST', async () => {
    server.use(
      http.get('*/api/entrenamientos', async () => {
        await delay(150)
        return HttpResponse.json(entrenamientos)
      }),
    )

    renderDetalle('hiit-express')

    expect(
      screen.getByRole('status', {
        name: 'Cargando el detalle del entrenamiento',
      }),
    ).toBeInTheDocument()

    // El detalle GraphQL ya puede haber resuelto, pero la lista REST sigue
    // pendiente: no debe aparecer el id como título.
    await new Promise((listo) => setTimeout(listo, 50))
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
    expect(
      screen.getByRole('status', {
        name: 'Cargando el detalle del entrenamiento',
      }),
    ).toBeInTheDocument()

    expect(
      await screen.findByRole('heading', { level: 1, name: 'HIIT express' }),
    ).toBeInTheDocument()
  })
})
