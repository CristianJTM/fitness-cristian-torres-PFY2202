import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  EntrenamientosProvider,
  useEntrenamientosContext,
} from './EntrenamientosContext.jsx'
import { renderWithProviders } from '../test/utils.jsx'

function Consumidor() {
  const { entrenamientos, loading, error } = useEntrenamientosContext()

  if (loading) return <p>cargando</p>
  if (error) return <p>error:{error.status}</p>

  return (
    <ul>
      {entrenamientos.map((entrenamiento) => (
        <li key={entrenamiento.id}>{entrenamiento.titulo}</li>
      ))}
    </ul>
  )
}

function ConsumidorConReintento() {
  const { entrenamientos, loading, error, reintentar } =
    useEntrenamientosContext()

  if (loading) return <p>cargando</p>
  if (error) return <p>error:{error.status}</p>

  return (
    <>
      <ul>
        {entrenamientos.map((entrenamiento) => (
          <li key={entrenamiento.id}>{entrenamiento.titulo}</li>
        ))}
      </ul>
      <button type="button" onClick={reintentar}>
        Reintentar
      </button>
    </>
  )
}

describe('EntrenamientosContext', () => {
  it('avisa si se consume fuera del proveedor', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(() => render(<Consumidor />)).toThrow(
      /debe usarse dentro de <EntrenamientosProvider>/,
    )
  })

  it('comparte la lista REST con los consumidores', async () => {
    renderWithProviders(<Consumidor />)

    expect(await screen.findByText('Cardio intenso en casa')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(6)
  })

  it('propaga el interruptor ?fail=500 de la URL al hook', async () => {
    renderWithProviders(<Consumidor />, { route: '/?fail=500' })

    expect(await screen.findByText('error:500')).toBeInTheDocument()
  })

  it('reintentar() sin ?fail vuelve a pedir la lista (refetch, no limpia la URL)', async () => {
    const pedir = vi.spyOn(globalThis, 'fetch')
    const usuario = userEvent.setup()

    renderWithProviders(<ConsumidorConReintento />)

    expect(await screen.findByText('Cardio intenso en casa')).toBeInTheDocument()
    expect(pedir).toHaveBeenCalledTimes(1)

    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))

    await waitFor(() => expect(pedir).toHaveBeenCalledTimes(2))
    expect(await screen.findByText('Cardio intenso en casa')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(6)
  })
})
