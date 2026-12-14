import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { describe, expect, it } from 'vitest'
import AppLayout from './AppLayout.jsx'

describe('AppLayout', () => {
  it('compone navbar, contenido de la ruta y pie', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<p>Contenido de la Home</p>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.getByRole('main')).toHaveTextContent('Contenido de la Home')
    expect(screen.getByRole('contentinfo')).toHaveTextContent(/MSW/)
  })
})
