const { Pool, neonConfig } = require('@neondatabase/serverless')
const ws = require('ws')

// Node 20 does not include a WebSocket implementation. Neon uses WebSockets
// to carry PostgreSQL traffic over the HTTPS port when direct TCP is blocked.
neonConfig.webSocketConstructor = ws

// Se exige DATABASE_URL. Si no está configurada (en Dokploy → Environment), el
// servidor debe fallar al iniciar — NO caer a un fallback con credenciales.
const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  console.error('[db] Falta la variable de entorno DATABASE_URL. Configurala en Dokploy → Environment y redeploy.')
  process.exit(1)
}

const pool = new Pool({
  connectionString,
  max: 5,
})

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err)
})

module.exports = pool
