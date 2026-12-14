import { Outlet } from 'react-router'
import Navbar from './Navbar.jsx'

export default function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="contenedor flex-1 pb-20 pt-10">
        <Outlet />
      </main>

      <footer className="contenedor pb-8 text-xs text-tinta/50">
        Datos simulados con MSW: REST para la lista y GraphQL para el detalle.
      </footer>
    </div>
  )
}
