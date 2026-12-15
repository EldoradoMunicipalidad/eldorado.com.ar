// Run: node server/init-db.js
// Initializes Neon PostgreSQL tables for Turnero + Habilitaciones

const { Pool, neonConfig } = require('@neondatabase/serverless')
const ws = require('ws')
const fs = require('fs')
const path = require('path')

// Node 20 does not include a WebSocket implementation. Use Neon's HTTPS-based
// transport so startup migrations work when direct PostgreSQL TCP is blocked.
neonConfig.webSocketConstructor = ws

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  console.error('[init-db] Falta DATABASE_URL. Configurá la variable antes de inicializar la base de datos.')
  process.exit(1)
}

const pool = new Pool({
  connectionString,
})

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads')
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
  console.log('📁 Created uploads directory')
}

async function init() {
  console.log('Connecting to Neon PostgreSQL...')

  await pool.query(fs.readFileSync(path.join(__dirname, 'panel-access.sql'), 'utf8'))

  // Run turnero schema
  const turneroSql = fs.readFileSync(path.join(__dirname, 'init.sql'), 'utf8')
  try {
    await pool.query(turneroSql)
    console.log('✅ Turnero tables initialized successfully!')
  } catch (err) {
    console.error('❌ Error initializing turnero tables:', err.message)
    process.exit(1)
  }

  // Run habilitaciones schema
  const habilitacionesSql = fs.readFileSync(path.join(__dirname, 'habilitaciones.sql'), 'utf8')
  try {
    await pool.query(habilitacionesSql)
    console.log('✅ Habilitaciones table initialized successfully!')
  } catch (err) {
    console.error('❌ Error initializing habilitaciones table:', err.message)
    process.exit(1)
  }

  // Safe migration: add new columns to existing habilitaciones table (if already existed)
  const migrationColumns = [
    'superficie_cubierta',
    'superficie_semicubierta',
    'superficie_total',
    'georeferenciacion',
  ]
  for (const col of migrationColumns) {
    try {
      await pool.query(`ALTER TABLE habilitaciones ADD COLUMN IF NOT EXISTS ${col} VARCHAR(50) DEFAULT ''`)
      console.log(`✅ Added column ${col} to habilitaciones`)
    } catch (err) {
      // Column might already exist — that's fine
      if (err.code !== '42701') { // duplicate_column
        console.warn(`⚠  Could not add column ${col}:`, err.message)
      }
    }
  }

  // Run reclamos schema
  const reclamosSql = fs.readFileSync(path.join(__dirname, 'reclamos.sql'), 'utf8')
  try {
    await pool.query(reclamosSql)
    console.log('✅ Reclamos tables initialized successfully!')
  } catch (err) {
    console.error('❌ Error initializing reclamos tables:', err.message)
    process.exit(1)
  }

  await pool.end()
  console.log('🎉 All done!')
}

init()
