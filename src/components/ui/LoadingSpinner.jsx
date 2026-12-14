export default function LoadingSpinner({
  etiqueta = 'Cargando entrenamientos',
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={etiqueta}
      className="flex items-center gap-3 border-l-4 border-tinta/20 py-8 pl-4 text-tinta/70"
    >
      <span
        aria-hidden="true"
        className="h-5 w-5 rounded-full border-2 border-tinta/20 border-t-pulso motion-safe:animate-spin"
      />
      <span className="text-sm font-semibold">{etiqueta}…</span>
    </div>
  )
}
