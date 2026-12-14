import { graphql, http, HttpResponse, delay } from 'msw'
import { buscarDetalle, entrenamientos } from './catalogo.js'

/**
 * Los mismos handlers alimentan el worker (navegador/Cypress) y el servidor
 * de MSW en Node (Vitest). `delayMs` permite apagar la latencia simulada en
 * los tests unitarios sin tocar el comportamiento real de la demo.
 */
export function crearHandlers({ delayMs = 1000 } = {}) {
  return [
    /** GET /api/entrenamientos — lista (REST) */
    http.get('*/api/entrenamientos', async ({ request }) => {
      await delay(delayMs)

      const { searchParams } = new URL(request.url)
      if (searchParams.get('fail') === '500') {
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
