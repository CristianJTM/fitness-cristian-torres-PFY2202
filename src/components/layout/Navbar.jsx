import { Link, NavLink } from 'react-router'

export default function Navbar() {
  return (
    <header className="border-b border-tinta/15">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4">
        <Link
          to="/"
          className="font-display text-lg leading-none text-tinta"
        >
          Fitness Tracker
        </Link>

        <nav aria-label="Principal">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `text-sm font-semibold transition-colors ${
                isActive
                  ? 'text-tinta underline decoration-pulso decoration-2 underline-offset-4'
                  : 'text-tinta/60 hover:text-tinta'
              }`
            }
          >
            Entrenamientos
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
