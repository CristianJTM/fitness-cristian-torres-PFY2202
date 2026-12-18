import { CATEGORIAS } from '../lib/categorias.js'

/**
 * FUENTE ÚNICA de datos mock.
 *
 * - `entrenamientos` alimenta el contrato REST (lista).
 * - `detalles` alimenta el contrato GraphQL (detalle por id).
 *
 * Ambos salen de aquí para que un cambio de dato (una repetición, una kcal)
 * se propague a la UI, a los tests unitarios y a Cypress a la vez.
 */

// Se re-exporta para que los consumidores del catálogo sigan teniendo una
// única puerta de entrada, sin duplicar la lista.
export { CATEGORIAS }

/** Shape REST: { id, titulo, duracionMinutos, categoria, emoji } */
export const entrenamientos = [
  {
    id: 'cardio-intenso',
    titulo: 'Cardio intenso en casa',
    duracionMinutos: 25,
    categoria: 'Cardio',
    emoji: '🏃',
  },
  {
    id: 'ciclismo-virtual',
    titulo: 'Ciclismo virtual',
    duracionMinutos: 45,
    categoria: 'Cardio',
    emoji: '🚴',
  },
  {
    id: 'pecho-espalda',
    titulo: 'Pecho y espalda con mancuernas',
    duracionMinutos: 40,
    categoria: 'Fuerza',
    emoji: '🏋️',
  },
  {
    id: 'pierna-gluteo',
    titulo: 'Pierna y glúteo',
    duracionMinutos: 35,
    categoria: 'Fuerza',
    emoji: '🦵',
  },
  {
    id: 'yoga-matinal',
    titulo: 'Yoga matinal',
    duracionMinutos: 30,
    categoria: 'Flexibilidad',
    emoji: '🧘',
  },
  {
    id: 'hiit-express',
    titulo: 'HIIT express',
    duracionMinutos: 15,
    categoria: 'HIIT',
    emoji: '⚡',
  },
]

/**
 * Shape GraphQL: { id, ejercicios: [{ nombre, repeticiones, series }], caloriasQuemadas }
 * Convención de la UI: se muestra «series × repeticiones» (4 × 12).
 */
export const detalles = {
  'cardio-intenso': {
    id: 'cardio-intenso',
    ejercicios: [
      { nombre: 'Burpees', repeticiones: 15, series: 4 },
      { nombre: 'Mountain climbers', repeticiones: 40, series: 3 },
      { nombre: 'Jumping jacks', repeticiones: 50, series: 3 },
      { nombre: 'Sprints en el sitio', repeticiones: 30, series: 4 },
    ],
    caloriasQuemadas: 320,
  },
  'ciclismo-virtual': {
    id: 'ciclismo-virtual',
    ejercicios: [
      { nombre: 'Rodada progresiva', repeticiones: 60, series: 1 },
      { nombre: 'Sprints en intervalos', repeticiones: 15, series: 8 },
      { nombre: 'Enfriamiento', repeticiones: 30, series: 1 },
    ],
    caloriasQuemadas: 430,
  },
  'pecho-espalda': {
    id: 'pecho-espalda',
    ejercicios: [
      { nombre: 'Flexiones', repeticiones: 12, series: 4 },
      { nombre: 'Remo con mancuerna', repeticiones: 10, series: 4 },
      { nombre: 'Fondos de tríceps', repeticiones: 12, series: 3 },
      { nombre: 'Superman', repeticiones: 15, series: 3 },
    ],
    caloriasQuemadas: 280,
  },
  'pierna-gluteo': {
    id: 'pierna-gluteo',
    ejercicios: [
      { nombre: 'Sentadillas', repeticiones: 15, series: 4 },
      { nombre: 'Zancadas', repeticiones: 12, series: 3 },
      { nombre: 'Peso muerto rumano', repeticiones: 10, series: 4 },
    ],
    caloriasQuemadas: 310,
  },
  'yoga-matinal': {
    id: 'yoga-matinal',
    ejercicios: [
      { nombre: 'Saludo al sol', repeticiones: 5, series: 1 },
      { nombre: 'Postura del perro', repeticiones: 30, series: 3 },
      { nombre: 'Giros de columna', repeticiones: 10, series: 2 },
    ],
    caloriasQuemadas: 150,
  },
  'hiit-express': {
    id: 'hiit-express',
    ejercicios: [
      { nombre: 'Tabata de sentadillas', repeticiones: 20, series: 8 },
      { nombre: 'Plancha', repeticiones: 30, series: 8 },
      { nombre: 'Escaladores', repeticiones: 24, series: 6 },
      { nombre: 'Burpees explosivos', repeticiones: 10, series: 4 },
    ],
    caloriasQuemadas: 260,
  },
}

/** Devuelve el detalle GraphQL de un id, o `null` si no existe. */
export function buscarDetalle(id) {
  return detalles[id] ?? null
}
