import { describe, expect, it, vi } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from '../test/server.js'
import { ApiError, API_BASE, pedirJson } from './api.js'

const URL_LISTA = `${API_BASE}entrenamientos`

describe('pedirJson', () => {
  it('devuelve el JSON del contrato REST cuando la respuesta es 200', async () => {
    const datos = await pedirJson(URL_LISTA)

    expect(Array.isArray(datos)).toBe(true)
    expect(datos).toHaveLength(6)
    expect(datos[0]).toMatchObject({
      id: expect.any(String),
      titulo: expect.any(String),
      duracionMinutos: expect.any(Number),
      categoria: expect.any(String),
      emoji: expect.any(String),
    })
  })

  it('lanza ApiError con status 500 y el mensaje del mock', async () => {
    server.use(
      http.get('*/api/entrenamientos', () =>
        HttpResponse.json({ error: 'Error del servidor' }, { status: 500 }),
      ),
    )

    const promesa = pedirJson(URL_LISTA)

    await expect(promesa).rejects.toBeInstanceOf(ApiError)
    await expect(promesa).rejects.toMatchObject({
      name: 'ApiError',
      status: 500,
      message: 'Error del servidor',
    })
  })

  it('usa un mensaje genérico cuando el error no trae JSON', async () => {
    server.use(
      http.get('*/api/entrenamientos', () =>
        new HttpResponse('<html>boom</html>', { status: 502 }),
      ),
    )

    await expect(pedirJson(URL_LISTA)).rejects.toMatchObject({
      status: 502,
      message: 'La petición falló con estado 502.',
    })
  })

  it('convierte una caída de red en ApiError de status 0', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('fetch failed'))

    await expect(pedirJson(URL_LISTA)).rejects.toMatchObject({
      name: 'ApiError',
      status: 0,
      message: expect.stringContaining('No pudimos conectar con el servidor'),
    })
  })

  it('relanza el AbortError sin envolverlo, para que el llamador lo ignore', async () => {
    const abortError = new DOMException('La operación fue abortada.', 'AbortError')
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(abortError)

    await expect(pedirJson(URL_LISTA)).rejects.toMatchObject({
      name: 'AbortError',
    })
  })
})
