import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client'

/**
 * En el navegador `import.meta.env.BASE_URL` es '/', pero Node no resuelve
 * URLs relativas: en jsdom componemos la URL absoluta con el origen real
 * para que MSW en Node pueda interceptarla.
 */
const BASE_URL = import.meta.env.BASE_URL ?? '/'
const ORIGEN =
  typeof window === 'undefined' ? 'http://localhost' : window.location.origin

export const GRAPHQL_URL = `${ORIGEN}${BASE_URL}graphql`

/** Un cliente nuevo por app (y uno nuevo por test: caché limpia). */
export function crearApolloClient() {
  return new ApolloClient({
    link: new HttpLink({ uri: GRAPHQL_URL }),
    cache: new InMemoryCache(),
  })
}

export const apolloClient = crearApolloClient()
