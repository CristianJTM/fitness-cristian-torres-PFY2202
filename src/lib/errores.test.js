import { describe, expect, it } from 'vitest'
import { mensajeErrorGraphQL } from './errores.js'

describe('mensajeErrorGraphQL', () => {
  it('traduce un error de red a un mensaje amigable, sin jerga técnica', () => {
    const error = { networkError: new TypeError('Failed to fetch') }

    const mensaje = mensajeErrorGraphQL(error)

    expect(mensaje).toContain('No pudimos conectar con el servidor')
    expect(mensaje).not.toContain('Failed to fetch')
  })

  it('respeta el mensaje de dominio cuando GraphQL responde con errors', () => {
    const error = {
      graphQLErrors: [{ message: 'No existe un entrenamiento con el id "x".' }],
    }

    expect(mensajeErrorGraphQL(error)).toBe(
      'No existe un entrenamiento con el id "x".',
    )
  })

  it('usa un mensaje genérico si el error no trae detalle', () => {
    expect(mensajeErrorGraphQL({})).toContain('No pudimos cargar la información')
    expect(mensajeErrorGraphQL(null)).toContain('No pudimos cargar la información')
  })
})
