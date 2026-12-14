export default function EjercicioItem({ nombre, series, repeticiones }) {
  return (
    <li className="flex items-baseline justify-between gap-4 border-b border-tinta/10 py-3 last:border-b-0">
      <span className="font-medium text-tinta">{nombre}</span>
      <span
        className="tnum whitespace-nowrap font-display text-xl text-tinta"
        aria-label={`${series} series de ${repeticiones} repeticiones`}
      >
        {series} × {repeticiones}
      </span>
    </li>
  )
}
