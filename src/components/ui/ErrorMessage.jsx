import { BOTON_PRIMARIO } from './estilos.js'

export default function ErrorMessage({
  titulo = 'Algo no salió como esperábamos.',
  mensaje,
  onRetry,
}) {
  return (
    <div role="alert" className="border-l-4 border-pulso bg-white/70 p-6">
      <p className="font-display text-2xl leading-tight text-tinta">{titulo}</p>
      {mensaje ? (
        <p className="mt-2 max-w-prose text-sm text-tinta/70">{mensaje}</p>
      ) : null}
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className={`mt-5 ${BOTON_PRIMARIO}`}
        >
          Reintentar
        </button>
      ) : null}
    </div>
  )
}
