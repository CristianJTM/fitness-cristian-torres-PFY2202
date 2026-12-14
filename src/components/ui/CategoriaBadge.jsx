const PALETA = {
  Cardio: { punto: 'bg-pulso', borde: 'border-l-pulso' },
  Fuerza: { punto: 'bg-fuerza', borde: 'border-l-fuerza' },
  Flexibilidad: { punto: 'bg-flex', borde: 'border-l-flex' },
  HIIT: { punto: 'bg-hiit', borde: 'border-l-hiit' },
}

const NEUTRA = { punto: 'bg-tinta/40', borde: 'border-l-tinta/40' }

/**
 * El color codifica la categoría (información, no decoración). Se exporta para
 * que la tarjeta y los chips del filtro usen exactamente el mismo código.
 */
export function paletaDeCategoria(categoria) {
  return PALETA[categoria] ?? NEUTRA
}

export default function CategoriaBadge({ categoria, className = '' }) {
  const { punto } = paletaDeCategoria(categoria)

  return (
    <span
      className={`inline-flex items-center gap-2 text-xs font-semibold text-tinta ${className}`}
    >
      <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${punto}`} />
      {categoria}
    </span>
  )
}
