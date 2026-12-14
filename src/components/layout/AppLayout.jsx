import { Outlet } from 'react-router'
import Navbar from './Navbar.jsx'

export default function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 pb-20 pt-10">
        <Outlet />
      </main>

      <footer className="mx-auto w-full max-w-5xl px-5 pb-8 text-xs text-tinta/50">
        Datos simulados con MSW: REST para la lista y GraphQL para el detalle.
      </footer>
    </div>
  )
}
