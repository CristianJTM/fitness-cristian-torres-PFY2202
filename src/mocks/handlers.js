import { graphql, http, HttpResponse, delay } from 'msw'
import { buscarDetalle, entrenamientos } from './catalogo.js'

/**
 * Los mismos handlers alimentan el worker (navegador/Cypress) y el servidor
 * de MSW en Node (Vitest). `delayMs` permite apagar la latencia simulada en
 * los tests unitarios sin tocar el comportamiento real de la demo.
 */
export function crearHandlers({
  delayMs = 1000,
  // En desarrollo React StrictMode ejecuta el efecto dos veces: el primer
  // fetch se aborta y nunca se ve, así que se consumen dos fallos para que el
  // error visible sea el segundo. En producción el efecto corre una sola vez.
  fallosIniciales = import.meta.env.DEV ? 2 : 1,
} = {}) {
  // Interruptor de error SOLO para la capa de mocks: `?fail=500` en la URL de
  // la página hace fallar las primeras peticiones de la lista. El siguiente
  // intento (Reintentar) responde normal, sin que la app sepa que existe.
  let fallosRestantes = fallosIniciales

  // El handler puede ejecutarse en el worker (navegador) o en Node (tests);
  // la URL de la página llega por el referrer o por `location` según el caso.
  const interruptorActivo = (request) => {
    const candidatas = [
      request.url,
      request.referrer,
      request.headers.get('referer') ?? '',
      globalThis.location?.href ?? '',
    ]

    return candidatas.some((url) => {
      try {
        return new URL(url).searchParams.get('fail') === '500'
      } catch {
        return false
      }
    })
  }

  return [
    /** GET /api/entrenamientos — lista (REST) */
    http.get('*/api/entrenamientos', async ({ request }) => {
      await delay(delayMs)

      if (interruptorActivo(request) && fallosRestantes > 0) {
        fallosRestantes -= 1
        return HttpResponse.json({ error: 'Error del servidor' }, { status: 500 })
      }

      return HttpResponse.json(entrenamientos)
    }),

    /** POST /graphql — detalle de un entrenamiento */
    graphql.query('DetalleEntrenamiento', async ({ variables }) => {
      await delay(delayMs)

      const detalle = buscarDetalle(variables?.id)
      if (!detalle) {
        // GraphQL responde 200 con `errors`: nunca un 404.
        return HttpResponse.json({
          data: { entrenamiento: null },
          errors: [
            {
              message: `No existe un entrenamiento con el id "${variables?.id}".`,
              path: ['entrenamiento'],
            },
          ],
        })
      }

      return HttpResponse.json({ data: { entrenamiento: detalle } })
    }),
  ]
}

/** Handlers de producción/demo: latencia de 1 s como pide el contrato. */
export const handlers = crearHandlers()
