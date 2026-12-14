import { ApolloProvider } from '@apollo/client'
import { BrowserRouter, Route, Routes } from 'react-router'
import AppLayout from './components/layout/AppLayout.jsx'
import { EntrenamientosProvider } from './context/EntrenamientosContext.jsx'
import { apolloClient } from './lib/apolloClient.js'
import DetalleEntrenamiento from './pages/DetalleEntrenamiento.jsx'
import Home from './pages/Home.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  // En GitHub Pages el sitio cuelga de /<repo>/, así que el router debe
  // ignorar ese prefijo. En dev y en tests BASE_URL es '/'.
  const basename = (import.meta.env.BASE_URL ?? '/').replace(/\/$/, '')

  return (
    <ApolloProvider client={apolloClient}>
      <BrowserRouter basename={basename || undefined}>
        <EntrenamientosProvider>
          <Routes>
            <Route element={<AppLayout />}>
              <Route index element={<Home />} />
              <Route
                path="entrenamiento/:id"
                element={<DetalleEntrenamiento />}
              />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </EntrenamientosProvider>
      </BrowserRouter>
    </ApolloProvider>
  )
}
