import { CATEGORIAS } from '../../mocks/catalogo.js'
import { paletaDeCategoria } from './CategoriaBadge.jsx'

/** Categoría sin filtro: la Home arranca acá. */
export const TODAS = 'Todas'

const FILTROS = [TODAS, ...CATEGORIAS]

/**
 * Chips de filtrado por categoría. Es presentacional: el estado del filtro vive
 * en la página, junto al listado que se filtra.
 */
export default function FiltroCategorias({ categoria, onCambiar }) {
  return (
    <section
      aria-label="Filtrar por categoría"
      className="flex flex-wrap gap-2"
    >
      {FILTROS.map((filtro) => {
        const activo = categoria === filtro

        return (
          <button
            key={filtro}
            type="button"
            aria-pressed={activo}
            onClick={() => onCambiar(filtro)}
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
  )
}
