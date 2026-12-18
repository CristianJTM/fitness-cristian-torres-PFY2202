const MENSAJE_CONEXION =
  'No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.'

const MENSAJE_GENERICO =
  'No pudimos cargar la información. Inténtalo de nuevo en unos momentos.'

/**
 * Traduce un ApolloError a un mensaje comprensible para la persona usuaria.
 *
 * - Error de red (servicio caído, sin conexión): mensaje propio, nunca
 *   «Failed to fetch» ni el detalle técnico de Apollo.
 * - Error de GraphQL con mensaje de dominio (p. ej. id inexistente): se
 *   respeta el mensaje del contrato, que ya viene redactado para el usuario.
 * - Cualquier otra forma: mensaje genérico.
 */
export function mensajeErrorGraphQL(error) {
  if (!error) return MENSAJE_GENERICO

  if (error.networkError) return MENSAJE_CONEXION

  const mensajeDominio = error.graphQLErrors?.[0]?.message
  if (mensajeDominio) return mensajeDominio

  return MENSAJE_GENERICO
}
