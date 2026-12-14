import { Link } from 'react-router'

export default function NotFound() {
  return (
    <div className="max-w-2xl">
      <p className="tnum font-display text-6xl leading-none text-pulso">404</p>
      <h1 className="mt-4 font-display text-3xl leading-tight">
        Esa página no existe.
      </h1>
      <p className="mt-3 max-w-prose text-tinta/70">
        Puede que el enlace esté mal escrito o que el entrenamiento ya no esté
        en el catálogo.
      </p>
      <Link
        to="/"
        className="mt-6 inline-block border border-tinta bg-tinta px-4 py-2 text-sm font-semibold text-papel transition-colors hover:border-pulso hover:bg-pulso"
      >
        Volver al inicio
      </Link>
    </div>
  )
}
