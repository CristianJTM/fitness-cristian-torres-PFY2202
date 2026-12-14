import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { useEntrenamientosContext } from '../context/EntrenamientosContext.jsx'
import EntrenamientoCard from '../components/ui/EntrenamientoCard.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import FiltroCategorias, { TODAS } from '../components/ui/FiltroCategorias.jsx'
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx'

export default function Home() {
  const { entrenamientos, loading, error, refetch } = useEntrenamientosContext()
  const [searchParams, setSearchParams] = useSearchParams()
  const [categoria, setCategoria] = useState(TODAS)

  // Interruptor de error del mock: `/?fail=500` llega hasta el handler REST.
  const fail = searchParams.get('fail')

  const visibles =
    categoria === TODAS
      ? entrenamientos
      : entrenamientos.filter(
          (entrenamiento) => entrenamiento.categoria === categoria,
        )

  const reintentar = () => {
    // Con el interruptor activo basta con limpiar la URL: el proveedor vuelve
    // a consultar la lista sin `?fail`. Sin interruptor, se pide de nuevo.
    if (fail) setSearchParams({}, { replace: true })
    else refetch()
  }

  return (
    <div>
      <header className="max-w-3xl">
        <h1 className="font-display text-5xl leading-[0.9] tracking-tight sm:text-6xl">
          Entrena hoy
        </h1>
        <p className="mt-4 max-w-prose text-tinta/70">
          {loading
            ? 'Cargando tus sesiones…'
            : `${entrenamientos.length} sesiones en el catálogo. Elige una para ver sus ejercicios, series y calorías.`}
        </p>
      </header>

      <div className="mt-8">
        <FiltroCategorias categoria={categoria} onCambiar={setCategoria} />
      </div>

      <div className="mt-8">
        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <ErrorMessage
            titulo="No pudimos cargar tus entrenamientos."
            mensaje={error.message}
            onRetry={reintentar}
          />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibles.map((entrenamiento) => (
              <li key={entrenamiento.id}>
                <EntrenamientoCard entrenamiento={entrenamiento} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
