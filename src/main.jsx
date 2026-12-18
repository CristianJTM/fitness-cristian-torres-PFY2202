import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { BASE_URL } from './lib/entorno.js'
import './index.css'

/**
 * El worker de MSW debe estar activo ANTES de montar React: si el primer
 * fetch sale antes de que el service worker controle la página, la app
 * arranca en estado de error.
 */
async function enableMocking() {
  const { worker } = await import('./mocks/browser.js')

  return worker.start({
    onUnhandledRequest: 'bypass',
    serviceWorker: { url: `${BASE_URL}mockServiceWorker.js` },
  })
}

function montarApp() {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )
}

enableMocking()
  .catch((error) => {
    // Si el worker no arranca, la app se monta igual y muestra su estado de
    // error normal en lugar de dejar una pantalla en blanco.
    console.error('No se pudo iniciar MSW:', error)
  })
  .finally(montarApp)
