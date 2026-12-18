# Fitness Tracker — PFY2202 Semana 8

Aplicación de seguimiento de entrenamientos construida desde cero para la actividad
sumativa de **Desarrollo Frontend II**. La app combina **REST mockeado** (lista de
entrenamientos) con **GraphQL mockeado** (detalle con ejercicios, series, repeticiones y
calorías), y ambas suites de pruebas —Vitest/RTL y Cypress— se diseñaron junto con la app,
no después.

- Repositorio: `fitness-cristian-torres-PFY2202`
- Sin backend real: todo el tráfico lo intercepta **MSW** (Service Worker en el navegador,
  `setupServer` en Node).

---

## Stack

| Pieza | Versión | Uso |
|---|---|---|
| React | 18.3.1 | UI con componentes funcionales y hooks |
| Vite | 6.x | Dev server y build (requerido por Vitest 4) |
| React Router | 7 | Rutas (`import` desde `react-router`) |
| Tailwind CSS | 3 | Todos los estilos |
| MSW | 2.x | REST + GraphQL mockeados |
| Apollo Client | 3 | Única vía para GraphQL (`useQuery`) |
| Vitest | 4.x | Tests unitarios/integración (equivalente a Jest) |
| React Testing Library | 16.x | Consultas e interacciones reales |
| Cypress | 16.x | E2E contra el dev server con MSW activo |
| @testing-library/cypress | 10.x | Selectores `findByRole/Text/LabelText` en E2E |

---

## Funcionalidades

1. **Lista de entrenamientos (REST)**: seis sesiones con título, duración, categoría y
   emoji, cargadas desde `GET /api/entrenamientos`.
2. **Detalle individual (GraphQL)**: ejercicios con series y repeticiones, y calorías
   quemadas, desde `query DetalleEntrenamiento`.
3. **Navegación completa** lista → detalle → vuelta, con página 404.
4. **Filtro por categoría** (Cardio, Fuerza, Flexibilidad, HIIT) en la Home: es el cuarto
   flujo E2E y aporta interacciones reales a los tests de RTL.

Estados de UI: carga con `role="status"`, error con `role="alert"` y botón **Reintentar**
que recupera la vista (lista y detalle), tanto por error de red como por respuesta 500.

### Rutas

| Ruta | Página | Datos |
|---|---|---|
| `/` | `Home` | REST (lista) + filtro local |
| `/entrenamiento/:id` | `DetalleEntrenamiento` | GraphQL (detalle) + REST (título/categoría/duración) |
| `*` | `NotFound` | — |

---

## Estructura

```text
src/
├─ mocks/
│  ├─ catalogo.js          # fuente única: 6 entrenamientos + detalles por id
│  ├─ handlers.js          # crearHandlers({ delayMs }) → REST + GraphQL (+ interruptor ?fail=500)
│  └─ browser.js           # setupWorker(...) para el navegador
├─ graphql/
│  └─ detalleEntrenamiento.js    # query gql separada de la vista
├─ lib/
│  ├─ entorno.js           # BASE_URL, BASENAME, raíz y urlAbsoluta()
│  ├─ api.js               # pedirJson(), ApiError, API_BASE
│  ├─ apolloClient.js      # ApolloClient → /graphql
│  ├─ categorias.js        # CATEGORIAS del dominio (sin depender de mocks/)
│  └─ errores.js           # mensajeErrorGraphQL(): traduce errores de Apollo
├─ context/
│  └─ EntrenamientosContext.jsx  # una sola consulta REST compartida + reintentar()
├─ hooks/
│  └─ useEntrenamientos.js       # fetch + loading/error/refetch + AbortController
├─ pages/
│  ├─ Home.jsx                   # grilla + filtro por categoría
│  ├─ DetalleEntrenamiento.jsx   # useQuery(variables: { id }) + estados REST/GraphQL
│  └─ NotFound.jsx
├─ components/
│  ├─ layout/  AppLayout.jsx, Navbar.jsx
│  └─ ui/      CategoriaBadge, EntrenamientoCard, EjercicioItem,
│              ErrorMessage, LoadingSpinner, FiltroCategorias, estilos.js
├─ test/
│  ├─ setup.js             # jest-dom, MSW Node, cleanup (sin parches globales)
│  ├─ server.js            # setupServer(crearHandlers({ delayMs: 0 }))
│  └─ utils.jsx            # renderConRuta y renderWithProviders
├─ App.jsx                 # ApolloProvider + BrowserRouter (BASENAME) + Rutas
└─ main.jsx                # arranca MSW ANTES de montar React (con catch)

cypress/
├─ e2e/                    01-navegacion · 02-detalle-datos · 03-manejo-errores · 04-filtro-categoria
└─ support/                e2e.js (testing-library) · commands.js (visitarHome)
scripts/
└─ e2e.mjs                 # levanta Vite, espera, corre Cypress y limpia el proceso
```

### Modularidad: una sola fuente por responsabilidad

| Responsabilidad | Único lugar |
|---|---|
| Datos de entrenamientos y detalles | `mocks/catalogo.js` |
| Latencia y contrato de los mocks | `mocks/handlers.js` (`crearHandlers`) |
| Origen de la app, `BASE_URL` y URLs absolutas | `lib/entorno.js` (`BASE_URL`, `BASENAME`, `urlAbsoluta`) |
| Cómo falla una petición REST | `lib/api.js` (`ApiError`) |
| Traducción de errores de GraphQL | `lib/errores.js` (`mensajeErrorGraphQL`) |
| Categorías del dominio | `lib/categorias.js` (`CATEGORIAS`) |
| Consulta GraphQL del detalle | `graphql/detalleEntrenamiento.js` |
| Lista REST compartida y reintento | `context/EntrenamientosContext.jsx` |
| Interruptor de error `?fail=500` | `mocks/handlers.js` (solo capa de mocks) |
| Chips del filtro por categoría | `components/ui/FiltroCategorias.jsx` |
| Color de cada categoría | `CategoriaBadge.jsx` (`paletaDeCategoria`) |
| Ancho de página | clase `.contenedor` en `index.css` |
| Botón principal (botón o enlace) | `components/ui/estilos.js` (`BOTON_PRIMARIO`) |
| Arranque de MSW | `main.jsx` |

Antes de refactorizar había tres copias del contenedor, dos del botón principal, dos del
cálculo de la URL base y el filtro vivía dentro de `Home.jsx`. Ahora cada pieza tiene un
único lugar y se puede probar sola.

---

## Contrato de los mocks

### REST — lista

```http
GET /api/entrenamientos        (delay 1000 ms)
200 → [
  { "id": "cardio-intenso", "titulo": "Cardio intenso en casa",
    "duracionMinutos": 25, "categoria": "Cardio", "emoji": "🏃" }
]
500 → { "error": "Error del servidor" }   (solo si la página se abrió con /?fail=500)
```

### GraphQL — detalle

```graphql
type Ejercicio { nombre: String!, repeticiones: Int!, series: Int! }
type DetalleEntrenamiento {
  id: ID!
  ejercicios: [Ejercicio!]!
  caloriasQuemadas: Int!
}
type Query { entrenamiento(id: ID!): DetalleEntrenamiento }
```

```graphql
query DetalleEntrenamiento($id: ID!) {
  entrenamiento(id: $id) {
    id
    ejercicios { nombre repeticiones series }
    caloriasQuemadas
  }
}
```

- Endpoint: `POST /graphql` con `graphql.query('DetalleEntrenamiento')` de MSW.
- **Id inexistente → HTTP 200 con `errors`** (convención GraphQL, nunca 404): la UI lee
  `error.graphQLErrors` y muestra el mensaje en el `role="alert"`.

### Catálogo (fuente única)

| id | Título | Min | Categoría | Ejercicios | kcal |
|---|---|---|---|---|---|
| `cardio-intenso` | Cardio intenso en casa | 25 | Cardio | 4 | 320 |
| `ciclismo-virtual` | Ciclismo virtual | 45 | Cardio | 3 | 430 |
| `pecho-espalda` | Pecho y espalda con mancuernas | 40 | Fuerza | 4 | 280 |
| `pierna-gluteo` | Pierna y glúteo | 35 | Fuerza | 3 | 310 |
| `yoga-matinal` | Yoga matinal | 30 | Flexibilidad | 3 | 150 |
| `hiit-express` | HIIT express | 15 | HIIT | 4 | 260 |

Ejemplo de detalle (`hiit-express`): Tabata de sentadillas 8 × 20, Plancha 8 × 30,
Escaladores 6 × 24, Burpees explosivos 4 × 10. Los tests unitarios y los E2E importan o
repiten estos valores desde `catalogo.js`, así que un cambio de dato se propaga a todo.

### Interruptor de error

`/?fail=500` vive **solo en la capa de mocks** (`mocks/handlers.js`): ni el hook, ni el
contexto, ni las páginas conocen el parámetro. El handler lee la URL de la página y hace
fallar las primeras peticiones de la lista; el siguiente intento responde 200, así que
**Reintentar** recupera la vista sin que la app limpie la URL. En desarrollo React
StrictMode ejecuta el efecto de carga dos veces (el primer fetch se aborta), por lo que
`fallosIniciales` es 2 en dev y 1 en el build de producción. Es el mismo mecanismo en
Vitest y en Cypress, por eso **ningún E2E usa `cy.intercept`**.

---

## Cómo correrlo

```bash
npm install
npm run dev             # http://localhost:5173
npm run build           # build de producción
npm run test            # Vitest (una pasada)
npm run test:watch      # Vitest en watch
npm run test:coverage   # cobertura con umbrales (falla si baja del mínimo)
npm run e2e             # levanta el server de E2E, corre los 4 specs y limpia
npm run e2e:open        # igual, pero con la GUI de Cypress
```

`src/main.jsx` arranca MSW antes de montar React; `public/mockServiceWorker.js` está
versionado a propósito.

---

## Publicación en GitHub Pages

Sitio: **https://cristianjtm.github.io/fitness-cristian-torres-PFY2202/**

```bash
npm run deploy   # build con base del repo + publicación en la rama gh-pages
```

Qué hace `scripts/build-pages.mjs`:

1. `vite build --base=/fitness-cristian-torres-PFY2202/` para que los assets resuelvan
   bajo el subdirectorio del repositorio.
2. Copia `dist/index.html` a `dist/404.html`: GitHub Pages sirve ese archivo en rutas
   desconocidas, así un enlace profundo (`/entrenamiento/hiit-express`) o un refresh no
   rompen el SPA.
3. Escribe `dist/.nojekyll` y `gh-pages` publica `dist` con `--dotfiles --no-history`
   (rama de un solo commit, sin build acumulado).

`App.jsx` toma el `basename` del router desde `lib/entorno.js` (`BASENAME`), de modo que el
mismo código funciona en dev (`/`) y en Pages (`/fitness-cristian-torres-PFY2202/`). Los
mocks también viajan: el Service Worker de MSW se registra bajo el `base` y cubre
`/api/entrenamientos` y `/graphql`, así que el sitio publicado no necesita backend.

Requisito único en GitHub: **Settings → Pages → Source: Deploy from a branch →
`gh-pages` → `/ (root)`**.

---

## Testing unitario: Vitest ≡ Jest

El proyecto usa **Vitest**, que expone la misma API de pruebas que Jest.
La equivalencia es directa:

| Jest | Vitest | Dónde se usa |
|---|---|---|
| `describe`, `it`, `expect` | idénticos | todos los archivos `.test.js(x)` |
| `jest.fn()` | `vi.fn()` | `ErrorMessage.test.jsx` |
| `jest.spyOn()` | `vi.spyOn()` | `useEntrenamientos.test.js` |
| `jest.mock()` | `vi.mock()` | no fue necesario (MSW cubre las APIs) |
| `jest-dom` matchers | `@testing-library/jest-dom/vitest` | `src/test/setup.js` |
| `jest --coverage` | `vitest run --coverage` | script `test:coverage` |
| `setupFilesAfterEnv` | `setupFiles` | `src/test/setup.js` |

Configuración en `vite.config.js`: `environment: 'jsdom'`, `globals: true`,
`environmentOptions.jsdom.url = 'http://localhost/'` (URLs deterministas) y umbrales de
cobertura `lines/functions/statements: 90`, `branches: 90`.

### Arquitectura de testing pensada desde el inicio

- **Una sola fuente de mocks**: `crearHandlers({ delayMs })` alimenta al worker del
  navegador (1000 ms, como pide el contrato) y al `setupServer` de Node (0 ms, para que la
  suite no espere). No hay mocks duplicados.
- **`renderWithProviders`**: Router en memoria + Apollo con **cliente nuevo por test**
  (sin caché heredada) + `EntrenamientosProvider`; `renderConRuta` cubre los casos que solo
  necesitan Router.
- **Entre tests**: solo `cleanup()` y `server.resetHandlers()`; la app no usa
  `localStorage` y el setup no parchea `fetch` globalmente.
- **Interacciones reales** con `userEvent`: clic en chips del filtro, en Reintentar y en
  enlaces; `findBy*` para las transiciones loading → datos.
- **AbortController probado**: al desmontar, la señal se aborta y una respuesta abortada
  no pinta error. Vitest 4 puentea el `AbortSignal` de jsdom con el `fetch` de Node.

---

## Cobertura real (`npm run test:coverage`)

**17 archivos de test · 59 tests · 59 passing** — salida real del último run:

| Archivo | % Stmts | % Branch | % Funcs | % Lines |
|---|---|---|---|---|
| **Total** | **100** | **95.45** | **100** | **100** |
| `src/App.jsx` | 100 | 100 | 100 | 100 |
| `components/layout/AppLayout.jsx` | 100 | 100 | 100 | 100 |
| `components/layout/Navbar.jsx` | 100 | 100 | 100 | 100 |
| `components/ui/CategoriaBadge.jsx` | 100 | 100 | 100 | 100 |
| `components/ui/EjercicioItem.jsx` | 100 | 100 | 100 | 100 |
| `components/ui/EntrenamientoCard.jsx` | 100 | 100 | 100 | 100 |
| `components/ui/ErrorMessage.jsx` | 100 | 100 | 100 | 100 |
| `components/ui/FiltroCategorias.jsx` | 100 | 100 | 100 | 100 |
| `components/ui/LoadingSpinner.jsx` | 100 | 100 | 100 | 100 |
| `components/ui/estilos.js` | 100 | 100 | 100 | 100 |
| `context/EntrenamientosContext.jsx` | 100 | 100 | 100 | 100 |
| `graphql/detalleEntrenamiento.js` | 100 | 100 | 100 | 100 |
| `hooks/useEntrenamientos.js` | 100 | 100 | 100 | 100 |
| `lib/api.js` | 100 | 100 | 100 | 100 |
| `lib/apolloClient.js` | 100 | 100 | 100 | 100 |
| `lib/categorias.js` | 100 | 100 | 100 | 100 |
| `lib/entorno.js` | 100 | 50 | 100 | 100 |
| `lib/errores.js` | 100 | 100 | 100 | 100 |
| `mocks/catalogo.js` | 100 | 100 | 100 | 100 |
| `mocks/handlers.js` | 100 | 86.66 | 100 | 100 |
| `pages/DetalleEntrenamiento.jsx` | 100 | 100 | 100 | 100 |
| `pages/Home.jsx` | 100 | 100 | 100 | 100 |
| `pages/NotFound.jsx` | 100 | 100 | 100 | 100 |

Excluidos: `main.jsx` (bootstrap), `mocks/browser.js` (Service Worker), `src/test/**` y los
propios archivos de test.

Las ramas sin cubrir son de **entorno, no de negocio**: el fallback
`typeof window === 'undefined'` de `lib/entorno.js` y los caminos defensivos del
interruptor de mocks en `handlers.js` (default de `fallosIniciales` según `DEV` y URL
candidata no parseable).

El proyecto fija umbrales de cobertura de 90 % en `vite.config.js`; el resultado real
(100 % en sentencias, líneas y funciones; 95.45 % en ramas) los supera.

---

## Testing E2E (Cypress) — ejecutado, no solo documentado

`npm run e2e` → **4 specs · 7 tests · 7 passing · exit 0**, contra el dev server con MSW.

| Spec | Tests | Qué valida |
|---|---|---|
| `01-navegacion.cy.js` | 1 | Lista (6 tarjetas) → detalle → vuelta a la lista → 404 → «Volver al inicio». Verifica pathname en cada salto |
| `02-detalle-datos.cy.js` | 2 | `/entrenamiento/hiit-express`: título, categoría, 15 min, 260 kcal y los 4 ejercicios con sus dosis exactas (8 × 20, 8 × 30, 6 × 24, 4 × 10) |
| `03-manejo-errores.cy.js` | 2 | `/?fail=500` → alerta + Reintentar → lista recuperada. Id inexistente → error GraphQL → vuelta a la Home |
| `04-filtro-categoria.cy.js` | 2 | Filtro Cardio (títulos exactos, 2 tarjetas), vuelta a «Todas»; detalle correcto desde una tarjeta filtrada (`pierna-gluteo`, 310 kcal, 4 × 15) y regreso |

Configuración (`cypress.config.js`):

- `baseUrl: http://127.0.0.1:5174` (host explícito IPv4, ver lecciones).
- `defaultCommandTimeout: 6000` por el `delay(1000)` de los handlers.
- Selectores con `@testing-library/cypress` en `cypress/support/e2e.js`.
- **Sin `cy.wait(número)`**: todo con `findBy*`, que reintenta solo.
- **Sin `cy.intercept`**: los dos tipos de error se provocan con el interruptor `?fail=500`
  y con un id inexistente, es decir, con MSW.

`scripts/e2e.mjs` levanta el server, espera a que responda, corre Cypress y apaga el árbol de
procesos con `taskkill /T` en Windows (o `SIGTERM` al grupo en POSIX, con `detached: true`
para que Vite no quede huérfano), devolviendo el exit code real de Cypress.

---

## Lecciones de entorno (y cómo se resolvieron)

1. **`import.meta.env.BASE_URL` no sirve para `fetch` en Node**: las URLs relativas no se
   resuelven fuera del navegador. `api.js` y `apolloClient.js` construyen URLs absolutas con
   `window.location.origin` (jsdom fija `http://localhost/`).
2. **jsdom vs undici (`AbortSignal`)**: en Node 24 el fetch nativo rechaza la señal de
   jsdom (`Expected signal to be an instance of AbortSignal`). Vitest 4 (con Vite 6) ya
   puentea ambos realms; se eliminó el parche global de `fetch` que había en
   `src/test/setup.js`. La app conserva su `AbortController` real y en Cypress viaja intacto.
   Tampoco se usa `localStorage` en los tests, así que el comportamiento de webstorage de
   Node 26 no los afecta.
3. **GraphQL responde 200 con `errors`**: nunca hay que esperar un 404; la rama de error se
   lee del objeto `error` de Apollo.
4. **Vite escuchaba solo en `::1`** y la espera de URL iba por IPv4: `npm run e2e` se quedaba
   colgado. Ahora `dev:e2e` usa `--host 127.0.0.1` y el `baseUrl` es `127.0.0.1:5174`.
5. **`wmic.exe` ya no existe en Windows 11**: `start-server-and-test` crasheaba al apagar el
   server (exit 1 y proceso huérfano). Se reemplazó por `scripts/e2e.mjs` (en POSIX el
   servidor se lanza en su propio grupo de procesos con `detached: true`).
6. **@testing-library/cypress v10 eliminó `queryBy*`**: las ausencias se verifican con
   `cy.get(...).should('not.exist')` o comparando el listado exacto de títulos.
7. **Token `base` de Tailwind**: `text-base` es un tamaño de fuente, no un color; el fondo se
   llama `papel` para evitar la colisión.
8. **Caché de Apollo entre tests**: cada `renderWithProviders` crea un cliente nuevo; de otro
   modo una respuesta cacheada contamina el test siguiente.

---

## Diseño de la interfaz

Dirección visual **«El Marcador»**: los números son el contenido del producto (minutos,
series × repeticiones, kcal), así que se tratan como el elemento protagonista.

- **Tipografía**: `Anton` para titulares y numerales (registro de afiche deportivo) y
  `Archivo` para el cuerpo, con cifras tabulares (`tnum`) para que las dosis alineen.
- **Color con significado**: el color codifica la categoría (rojo Cardio, azul acero Fuerza,
  verde Flexibilidad, ámbar HIIT). Fondo `#F2F3EE` con textura sutil de papel, tinta
  `#1A1C1F`; sin degradados ni sombras repetidas.
- **Accesibilidad**: foco visible, `aria-pressed` en los chips, `role="status"`/`role="alert"`,
  emojis `aria-hidden` y la dosis anunciada como «8 series de 30 repeticiones».
- **Movimiento**: solo el spinner de carga (`motion-safe`), ningún efecto decorativo.
