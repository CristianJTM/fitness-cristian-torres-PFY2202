import { useQuery } from '@apollo/client'
import { Link, useParams } from 'react-router'
import { useEntrenamientosContext } from '../context/EntrenamientosContext.jsx'
import { DETALLE_ENTRENAMIENTO } from '../graphql/detalleEntrenamiento.js'
import { mensajeErrorGraphQL } from '../lib/errores.js'
import CategoriaBadge from '../components/ui/CategoriaBadge.jsx'
import EjercicioItem from '../components/ui/EjercicioItem.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx'

export default function DetalleEntrenamiento() {
  const { id } = useParams()
  const {
    entrenamientos,
    loading: cargandoLista,
    error: errorLista,
    reintentar,
  } = useEntrenamientosContext()
  const {
    data,
    loading: cargandoDetalle,
    error: errorDetalle,
    refetch,
  } = useQuery(DETALLE_ENTRENAMIENTO, { variables: { id } })

  // Título, categoría y duración vienen de la consulta REST compartida: el
  // detalle GraphQL sólo trae ejercicios y calorías.
  const resumen = entrenamientos.find((entrenamiento) => entrenamiento.id === id)
  const detalle = data?.entrenamiento

  const cargando = cargandoLista || cargandoDetalle
  const error = errorLista ?? errorDetalle

  const reintentarTodo = () => {
    if (errorLista) reintentar()
    if (errorDetalle) refetch()
  }

  return (
    <article>
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-semibold text-tinta/60 transition-colors hover:text-tinta"
      >
        <span aria-hidden="true">←</span> Volver a los entrenamientos
      </Link>

      {cargando ? (
        <LoadingSpinner etiqueta="Cargando el detalle del entrenamiento" />
      ) : error ? (
        <div className="mt-6">
          <ErrorMessage
            titulo={
              errorLista
                ? 'No pudimos cargar este entrenamiento.'
                : 'No pudimos abrir este entrenamiento.'
            }
            mensaje={
              errorLista
                ? errorLista.message
                : mensajeErrorGraphQL(errorDetalle)
            }
            onRetry={reintentarTodo}
          />
        </div>
      ) : (
        <div className="mt-6">
          {resumen ? (
            <div className="flex flex-wrap items-center gap-4">
              <CategoriaBadge categoria={resumen.categoria} />
              <span className="tnum text-sm font-semibold text-tinta/60">
                {resumen.duracionMinutos} min
              </span>
            </div>
          ) : null}

          <h1 className="mt-3 font-display text-4xl leading-[0.95] tracking-tight sm:text-5xl">
            {resumen?.titulo ?? id}
          </h1>

          <p className="mt-6 flex items-baseline gap-3">
            <span className="tnum font-display text-numeral text-tinta">
              {detalle.caloriasQuemadas}
            </span>
            <span className="text-sm font-semibold text-tinta/60">
              kcal quemadas
            </span>
          </p>

          <section className="mt-8">
            <h2 className="font-display text-xl">Ejercicios</h2>
            <ul className="mt-2">
              {detalle.ejercicios.map((ejercicio, indice) => (
                <EjercicioItem
                  key={`${ejercicio.nombre}-${indice}`}
                  {...ejercicio}
                />
              ))}
            </ul>
          </section>
        </div>
      )}
    </article>
  )
}
