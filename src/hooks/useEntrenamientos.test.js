import { act, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '../lib/api.js'
import { server } from '../test/server.js'
import { useEntrenamientos } from './useEntrenamientos.js'

describe('useEntrenamientos', () => {
  it('arranca en loading y entrega las 6 sesiones del contrato REST', async () => {
    const { result } = renderHook(() => useEntrenamientos())

    expect(result.current.loading).toBe(true)
    expect(result.current.entrenamientos).toEqual([])

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.error).toBeNull()
    expect(result.current.entrenamientos).toHaveLength(6)
    expect(result.current.entrenamientos[0]).toMatchObject({
      id: 'cardio-intenso',
      categoria: 'Cardio',
    })
  })

  it('expone el ApiError de la lista cuando el servidor responde 500', async () => {
    server.use(
      http.get('*/api/entrenamientos', () =>
        HttpResponse.json({ error: 'Error del servidor' }, { status: 500 }),
      ),
    )

    const { result } = renderHook(() => useEntrenamientos())

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.error).toBeInstanceOf(ApiError)
    expect(result.current.error.status).toBe(500)
    expect(result.current.error.message).toBe('Error del servidor')
    expect(result.current.entrenamientos).toEqual([])
  })

  it('se recupera al reintentar después de un error', async () => {
    server.use(
      http.get('*/api/entrenamientos', () =>
        HttpResponse.json({ error: 'Error del servidor' }, { status: 500 }),
      ),
    )

    const { result } = renderHook(() => useEntrenamientos())

    await waitFor(() => expect(result.current.error).not.toBeNull())

    server.resetHandlers()
    act(() => result.current.refetch())

    await waitFor(() => expect(result.current.entrenamientos).toHaveLength(6))

    expect(result.current.error).toBeNull()
  })

  it('refetch() dispara una petición nueva', async () => {
    const pedir = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue({ ok: true, json: async () => [{ id: 'uno' }] })

    const { result } = renderHook(() => useEntrenamientos())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(pedir).toHaveBeenCalledTimes(1)

    act(() => result.current.refetch())

    await waitFor(() => expect(pedir).toHaveBeenCalledTimes(2))
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.entrenamientos).toEqual([{ id: 'uno' }])
  })

  it('ignora el AbortError en vez de mostrar un error', async () => {
    const abortado = new DOMException('La operación fue abortada.', 'AbortError')
    const pedir = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValue(abortado)

    const { result } = renderHook(() => useEntrenamientos())

    await waitFor(() => expect(pedir).toHaveBeenCalled())

    expect(result.current.error).toBeNull()
    expect(result.current.entrenamientos).toEqual([])
  })

  it('aborta la petición en curso al desmontar', async () => {
    let senal
    vi.spyOn(globalThis, 'fetch').mockImplementation((url, { signal } = {}) => {
      senal = signal
      return new Promise(() => {})
    })

    const { unmount } = renderHook(() => useEntrenamientos())

    await waitFor(() => expect(senal).toBeDefined())
    expect(senal.aborted).toBe(false)

    unmount()

    expect(senal.aborted).toBe(true)
  })

  it('ignora una respuesta que llega después de desmontar', async () => {
    let resolver
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      () =>
        new Promise((resolve) => {
          resolver = resolve
        }),
    )

    const { unmount } = renderHook(() => useEntrenamientos())

    await waitFor(() => expect(resolver).toBeDefined())
    unmount()

    resolver({ ok: true, json: async () => [{ id: 'tarde' }] })
    await new Promise((listo) => setTimeout(listo, 0))
  })
})
