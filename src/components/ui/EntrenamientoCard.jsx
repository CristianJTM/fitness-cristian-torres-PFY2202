import { Link } from 'react-router'
import CategoriaBadge, { paletaDeCategoria } from './CategoriaBadge.jsx'

export default function EntrenamientoCard({ entrenamiento }) {
  const { id, titulo, duracionMinutos, categoria, emoji } = entrenamiento
  const { borde } = paletaDeCategoria(categoria)

  return (
    <Link
      to={`/entrenamiento/${id}`}
      className={`group flex h-full flex-col border border-l-4 border-tinta/15 ${borde} bg-white/70 p-5 transition-colors hover:bg-white`}
    >
      <div className="flex items-start justify-between gap-3">
        <CategoriaBadge categoria={categoria} />
        <span aria-hidden="true" className="text-2xl leading-none">
          {emoji}
        </span>
      </div>

      <h2 className="mt-4 font-display text-2xl leading-[1.05] text-tinta group-hover:underline">
        {titulo}
      </h2>

      <p className="mt-auto pt-6">
        <span className="tnum font-display text-4xl leading-none text-tinta">
          {duracionMinutos}
        </span>
        <span className="ml-1.5 text-xs font-semibold text-tinta/60">min</span>
      </p>
    </Link>
  )
}
