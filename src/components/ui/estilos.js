/**
 * Estilos compartidos que se repiten en más de un componente. Se centralizan
 * acá en vez de copiar la cadena de clases: si el botón cambia de forma, cambia
 * en todos los lugares que lo usan.
 */

/** Acción principal (botón o enlace): bloque de tinta que se vuelve rojo al pasar. */
export const BOTON_PRIMARIO =
  'inline-flex items-center border border-tinta bg-tinta px-4 py-2 text-sm font-semibold text-papel transition-colors hover:border-pulso hover:bg-pulso'
