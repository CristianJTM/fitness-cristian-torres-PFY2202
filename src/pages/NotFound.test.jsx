import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import NotFound from './NotFound.jsx'
import { renderConRuta } from '../test/utils.jsx'

describe('NotFound', () => {
  it('explica el 404 y ofrece volver al inicio', () => {
    renderConRuta(<NotFound />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Esa página no existe.' }),
    ).toBeInTheDocument()
    expect(screen.getByText('404')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute(
      'href',
      '/',
    )
  })
})
