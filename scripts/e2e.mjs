/**
 * Runner E2E: levanta el dev server, espera a que responda, ejecuta Cypress y
 * apaga el server pase lo que pase.
 *
 * Reemplaza a start-server-and-test porque esa librería mata el proceso con
 * `wmic.exe`, que ya no existe en Windows 11 (ENOENT / crash al final del run).
 *
 * Uso: node scripts/e2e.mjs [--open]
 */
import { spawn, spawnSync } from 'node:child_process'
import process from 'node:process'

const URL_SERVIDOR = 'http://127.0.0.1:5174/'
const ABIERTO = process.argv.includes('--open')
const ESPERA_MAXIMA_MS = 30_000
const INTERVALO_MS = 500
const ES_WINDOWS = process.platform === 'win32'

const servidor = spawn('npm run dev:e2e', {
  stdio: 'inherit',
  shell: true,
  // En POSIX, detached crea un grupo de procesos propio para que
  // process.kill(-pid) alcance también a Vite; en Windows se usa taskkill /T.
  detached: !ES_WINDOWS,
})

let servidorTerminado = false
servidor.on('exit', () => {
  servidorTerminado = true
})

function detenerServidor() {
  if (!servidor.pid || servidorTerminado) return

  if (ES_WINDOWS) {
    // /T mata el árbol completo (cmd → npm → vite); /F evita el prompt.
    spawnSync('taskkill', ['/pid', String(servidor.pid), '/T', '/F'], {
      stdio: 'ignore',
    })
    return
  }

  try {
    process.kill(-servidor.pid, 'SIGTERM')
  } catch {
    servidor.kill('SIGTERM')
  }
}

async function esperarServidor() {
  const limite = Date.now() + ESPERA_MAXIMA_MS

  while (Date.now() < limite) {
    if (servidorTerminado) {
      throw new Error('El dev server terminó antes de responder (¿puerto 5174 ocupado?).')
    }

    try {
      const respuesta = await fetch(URL_SERVIDOR)
      if (respuesta.ok) return
    } catch {
      // El server todavía no acepta conexiones: se reintenta.
    }

    await new Promise((listo) => setTimeout(listo, INTERVALO_MS))
  }

  throw new Error(`El dev server no respondió en ${URL_SERVIDOR} a los 30 s.`)
}

try {
  await esperarServidor()

  const cypress = spawnSync(`npx cypress ${ABIERTO ? 'open' : 'run'}`, {
    stdio: 'inherit',
    shell: true,
  })

  process.exitCode = cypress.status ?? 1
} catch (error) {
  console.error(`\n[e2e] ${error.message}`)
  process.exitCode = 1
} finally {
  detenerServidor()
}
