import { gql, useQuery } from '@apollo/client'
import { Link, useParams } from 'react-router'
import { useEntrenamientosContext } from '../context/EntrenamientosContext.jsx'
import CategoriaBadge from '../components/ui/CategoriaBadge.jsx'
import EjercicioItem from '../components/ui/EjercicioItem.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx'

export const DETALLE_ENTRENAMIENTO = gql`
  query DetalleEntrenamiento($id: ID!) {
    entrenamiento(id: $id) {
      id
      ejercicios {
        nombre
        repeticiones
        series
      }
      caloriasQuemadas
    }
  }
`

export default function DetalleEntrenamiento() {
  const { id } = useParams()
  const { entrenamientos } = useEntrenamientosContext()
  const { data, loading, error, refetch } = useQuery(DETALLE_ENTRENAMIENTO, {
    variables: { id },
  })

  // Título, categoría y duración vienen de la consulta REST compartida: el
  // detalle GraphQL sólo trae ejercicios y calorías.
  const resumen = entrenamientos.find((entrenamiento) => entrenamiento.id === id)
  const detalle = data?.entrenamiento

  return (
    <article>
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-semibold text-tinta/60 transition-colors hover:text-tinta"
      >
        <span aria-hidden="true">←</span> Volver a los entrenamientos
      </Link>

      {loading ? (
        <LoadingSpinner etiqueta="Cargando el detalle del entrenamiento" />
      ) : error ? (
        <div className="mt-6">
          <ErrorMessage
            titulo="No pudimos abrir este entrenamiento."
            mensaje={error.message}
            onRetry={() => refetch()}
          />
        </div>
      ) : (
        <div className="mt-6">
          <div className="flex flex-wrap items-center gap-4">
            {resumen ? <CategoriaBadge categoria={resumen.categoria} /> : null}
            {resumen ? (
              <span className="tnum text-sm font-semibold text-tinta/60">
                {resumen.duracionMinutos} min
              </span>
            ) : null}
          </div>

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
              {detalle.ejercicios.map((ejercicio) => (
                <EjercicioItem key={ejercicio.nombre} {...ejercicio} />
              ))}
            </ul>
          </section>
        </div>
      )}
    </article>
  )
}
