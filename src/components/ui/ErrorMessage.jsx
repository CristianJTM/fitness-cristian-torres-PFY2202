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
          className="mt-5 inline-flex items-center border border-tinta bg-tinta px-4 py-2 text-sm font-semibold text-papel transition-colors hover:border-pulso hover:bg-pulso"
        >
          Reintentar
        </button>
      ) : null}
    </div>
  )
}
