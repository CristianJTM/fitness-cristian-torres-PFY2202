import { afterEach, describe, expect, it } from 'vitest'
import { API_BASE } from '../lib/api.js'
import { server } from '../test/server.js'
import { crearHandlers } from './handlers.js'

const URL_LISTA = `${API_BASE}entrenamientos`

describe('interruptor ?fail=500 de los mocks', () => {
  afterEach(() => {
    window.history.replaceState({}, '', '/')
  })

  it('falla la primera petición de la lista y deja pasar el reintento', async () => {
    server.use(...crearHandlers({ delayMs: 0, fallosIniciales: 1 }))
    window.history.replaceState({}, '', '/?fail=500')

    const primera = await fetch(URL_LISTA)
    expect(primera.status).toBe(500)
    expect(await primera.json()).toEqual({ error: 'Error del servidor' })

    const reintento = await fetch(URL_LISTA)
    expect(reintento.status).toBe(200)
    expect(await reintento.json()).toHaveLength(6)
  })

  it('en desarrollo tolera la doble petición de StrictMode antes del reintento', async () => {
    server.use(...crearHandlers({ delayMs: 0, fallosIniciales: 2 }))
    window.history.replaceState({}, '', '/?fail=500')

    expect((await fetch(URL_LISTA)).status).toBe(500)
    expect((await fetch(URL_LISTA)).status).toBe(500)
    expect((await fetch(URL_LISTA)).status).toBe(200)
  })

  it('sin el interruptor devuelve la lista directamente', async () => {
    server.use(...crearHandlers({ delayMs: 0, fallosIniciales: 1 }))

    const respuesta = await fetch(URL_LISTA)
    expect(respuesta.status).toBe(200)
  })
})
