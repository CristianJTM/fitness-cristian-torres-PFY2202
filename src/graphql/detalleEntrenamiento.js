import { gql } from '@apollo/client'

/** Consulta GraphQL del detalle: ejercicios y calorías de un entrenamiento. */
export const DETALLE_ENTRENAMIENTO = gql`
  query DetalleEntrenamiento($id: ID!) {
    entrenamiento(id: $id) {
      id
      ejercicios {
        nombre
        repeticiones
        series
      }
      caloriasQuemadas
    }
  }
`
