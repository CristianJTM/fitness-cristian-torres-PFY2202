import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { useEntrenamientosContext } from '../context/EntrenamientosContext.jsx'
import { CATEGORIAS } from '../mocks/catalogo.js'
import { paletaDeCategoria } from '../components/ui/CategoriaBadge.jsx'
import EntrenamientoCard from '../components/ui/EntrenamientoCard.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx'

const FILTROS = ['Todas', ...CATEGORIAS]

export default function Home() {
  const { entrenamientos, loading, error, refetch } = useEntrenamientosContext()
  const [searchParams, setSearchParams] = useSearchParams()
  const [categoria, setCategoria] = useState('Todas')

  // Interruptor de error del mock: `/?fail=500` llega hasta el handler REST.
  const fail = searchParams.get('fail')

  const visibles =
    categoria === 'Todas'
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

      <section
        aria-label="Filtrar por categoría"
        className="mt-8 flex flex-wrap gap-2"
      >
        {FILTROS.map((filtro) => {
          const activo = categoria === filtro

          return (
            <button
              key={filtro}
              type="button"
              aria-pressed={activo}
              onClick={() => setCategoria(filtro)}
              className={`inline-flex items-center gap-2 border px-3 py-1.5 text-sm font-semibold transition-colors ${
                activo
                  ? 'border-tinta bg-tinta text-papel'
                  : 'border-tinta/20 text-tinta/80 hover:border-tinta hover:text-tinta'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${paletaDeCategoria(filtro).punto}`}
              />
              {filtro}
            </button>
          )
        })}
      </section>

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
