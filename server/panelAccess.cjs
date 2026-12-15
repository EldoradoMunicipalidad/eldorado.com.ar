const { createHash, randomBytes, timingSafeEqual } = require('node:crypto')
const { Router } = require('express')
const { rateLimit, ipKeyGenerator } = require('express-rate-limit')
const { bcrypt, makeLoginLimiter } = require('./authMiddleware.cjs')
const pool = require('./db.cjs')
const panels = require('./panels.json')

const hash = (value) => createHash('sha256').update(value).digest('hex')
const validPanel = (panel) => Object.hasOwn(panels, panel)
const validUsername = (username) => typeof username === 'string' && /^[a-z0-9][a-z0-9._-]{2,39}$/.test(username)
const validPassword = (password) => typeof password === 'string' && password.length >= 14 && Buffer.byteLength(password) <= 72
const readToken = (req) => req.get('authorization')?.match(/^Bearer (panel_[a-f0-9]{64})$/)?.[1]

async function isActive() {
  const { rows } = await pool.query('SELECT 1 FROM panel_access_activation WHERE singleton')
  return rows.length > 0
}

function unavailable(res) {
  return res.status(503).json({ error: 'El acceso administrativo no está disponible. Intentá de nuevo.' })
}

function requirePanel(allowed, legacy) {
  return async (req, res, next) => {
    const scopes = typeof allowed === 'function' ? allowed(req) : allowed
    const token = readToken(req)
    try {
      if (!token) {
        if (legacy && !(await isActive())) return legacy(req, res, next)
        return res.status(401).json({ error: 'Iniciá sesión en este panel.' })
      }
      const { rows: [account] } = await pool.query(`
        SELECT a.username, a.panel FROM panel_sessions s JOIN panel_accounts a USING (username)
        WHERE s.token_hash = $1 AND s.expires_at > now() AND s.credential_version = a.credential_version
      `, [hash(token)])
      if (!account) return res.status(401).json({ error: 'La sesión venció. Volvé a iniciar sesión.' })
      if (!scopes.includes(account.panel)) return res.status(403).json({ error: 'La cuenta no tiene permiso para este panel.' })
      req.admin = { username: account.username, rol: 'admin' }
      req.panelAccount = account
      next()
    } catch {
      return unavailable(res)
    }
  }
}

async function legacyOnly(_req, res, next) {
  try {
    if (await isActive()) return res.status(401).json({ error: 'Usá el acceso propio del panel.' })
    next()
  } catch {
    return unavailable(res)
  }
}

// The existing user managers keep their UI and can only manage the assigned panel.
function managePanelAccounts(panel) {
  return async (req, res, next) => {
    if (!req.panelAccount) return next()
    try {
      if (req.method === 'GET') {
        const { rows } = await pool.query(`
          SELECT username, 'admin' AS rol, nombre, email, last_login FROM panel_accounts
          WHERE panel = $1 ORDER BY username
        `, [panel])
        return res.json(rows)
      }
      if (req.method === 'DELETE') {
        const { rowCount } = await pool.query(`
          DELETE FROM panel_accounts WHERE username = $1 AND panel = $2 AND NOT primary_account AND username <> $3
        `, [req.params.username, panel, req.admin.username])
        if (!rowCount) return res.status(404).json({ error: 'La cuenta no existe o no se puede dar de baja.' })
        return res.json({ success: true })
      }
      const { username, password, nombre, email } = req.body ?? {}
      if (!validUsername(username) || !validPassword(password)) {
        return res.status(400).json({ error: 'Usá un usuario de 3 a 40 caracteres en minúscula y una contraseña de 14 a 72 bytes.' })
      }
      const passwordHash = await bcrypt.hash(password, 12)
      const { rows: [account] } = await pool.query(`
        INSERT INTO panel_accounts (username, panel, password_hash, nombre, email)
        VALUES ($1, $2, $3, $4, $5) ON CONFLICT DO NOTHING RETURNING username, 'admin' AS rol, nombre, email
      `, [username, panel, passwordHash, typeof nombre === 'string' ? nombre.slice(0, 200) : '', typeof email === 'string' ? email.slice(0, 254) : ''])
      if (!account) return res.status(409).json({ error: 'Ese usuario ya existe.' })
      return res.status(201).json(account)
    } catch {
      return unavailable(res)
    }
  }
}

const router = Router()
router.use((_req, res, next) => { res.set('Cache-Control', 'no-store'); next() })
const panelLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `${ipKeyGenerator(req.ip)}:${validPanel(req.params.panel) ? req.params.panel : 'unknown'}`,
  message: { error: 'Demasiados intentos. Esperá 15 minutos.' },
})

router.get('/status', async (_req, res) => {
  try {
    const active = await isActive()
    res.json({ active, setupAvailable: !active && /^[a-f0-9]{64}$/.test(process.env.PANEL_SETUP_KEY_SHA256 || '') })
  } catch {
    unavailable(res)
  }
})

router.post('/activate', makeLoginLimiter(), async (req, res) => {
  const { setupKey, accounts } = req.body ?? {}
  const expected = process.env.PANEL_SETUP_KEY_SHA256 || ''
  if (!/^[a-f0-9]{64}$/.test(expected) || typeof setupKey !== 'string' || setupKey.length < 24 || setupKey.length > 512 ||
      !timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(hash(setupKey), 'hex'))) {
    return res.status(403).json({ error: 'Clave de configuración inválida.' })
  }
  if (!Array.isArray(accounts) || accounts.length !== Object.keys(panels).length ||
      accounts.some((account) => !account || !validPanel(account.panel) || !validUsername(account.username) || !validPassword(account.password)) ||
      ['panel', 'username', 'password'].some((field) => new Set(accounts.map((account) => account[field])).size !== accounts.length)) {
    return res.status(400).json({ error: 'Completá todos los paneles con usuarios y contraseñas diferentes.' })
  }
  let client
  try {
    if (await isActive()) return res.status(409).json({ error: 'Los accesos ya están configurados.' })
    const accountsWithHashes = await Promise.all(accounts.map(async ({ panel, username, password }) => ({
      panel, username, passwordHash: await bcrypt.hash(password, 12),
    })))
    client = await pool.connect()
    await client.query('BEGIN')
    const { rowCount } = await client.query('INSERT INTO panel_access_activation DEFAULT VALUES ON CONFLICT DO NOTHING')
    if (!rowCount) {
      await client.query('ROLLBACK')
      return res.status(409).json({ error: 'Los accesos ya están configurados.' })
    }
    for (const { panel, username, passwordHash } of accountsWithHashes) {
      await client.query(`
        INSERT INTO panel_accounts (panel, username, password_hash, primary_account) VALUES ($1, $2, $3, true)
      `, [panel, username, passwordHash])
    }
    await client.query('COMMIT')
    return res.status(201).json({ active: true })
  } catch {
    if (client) await client.query('ROLLBACK').catch(() => {})
    return unavailable(res)
  } finally {
    client?.release()
  }
})

router.post('/:panel/login', async (req, res, next) => {
  if (!validPanel(req.params.panel)) return res.sendStatus(404)
  try {
    if (!(await isActive())) return res.status(409).json({ legacy: true })
    next()
  } catch {
    return unavailable(res)
  }
}, panelLoginLimiter, async (req, res) => {
  const { panel } = req.params
  const { username, password } = req.body ?? {}
  try {
    if (!validUsername(username) || !validPassword(password)) return res.status(401).json({ error: 'Credenciales inválidas.' })
    const { rows: [account] } = await pool.query(`
      SELECT password_hash FROM panel_accounts WHERE panel = $1 AND username = $2
    `, [panel, username])
    if (!account || !(await bcrypt.compare(password, account.password_hash))) {
      return res.status(401).json({ error: 'Credenciales inválidas.' })
    }
    const token = `panel_${randomBytes(32).toString('hex')}`
    const { rowCount } = await pool.query(`
      INSERT INTO panel_sessions (token_hash, username, credential_version, expires_at)
      SELECT $1, username, credential_version, now() + interval '8 hours' FROM panel_accounts WHERE username = $2 AND password_hash = $3
    `, [hash(token), username, account.password_hash])
    if (!rowCount) return res.status(401).json({ error: 'Volvé a iniciar sesión.' })
    await pool.query('UPDATE panel_accounts SET last_login = now() WHERE username = $1', [username])
    await pool.query('DELETE FROM panel_sessions WHERE username = $1 AND expires_at <= now()', [username])
    return res.json({ authenticated: true, username, token })
  } catch {
    return unavailable(res)
  }
})

router.get('/:panel/session', requirePanel((req) => [req.params.panel]), (req, res) => {
  res.json({ username: req.admin.username })
})

router.post('/:panel/logout', async (req, res) => {
  const token = readToken(req)
  if (!token) return res.sendStatus(204)
  try {
    await pool.query('DELETE FROM panel_sessions WHERE token_hash = $1', [hash(token)])
    return res.sendStatus(204)
  } catch {
    return unavailable(res)
  }
})

router.post('/:panel/password', requirePanel((req) => [req.params.panel]), async (req, res) => {
  const { currentPassword, newPassword } = req.body ?? {}
  if (!validPassword(currentPassword) || !validPassword(newPassword) || currentPassword === newPassword) {
    return res.status(400).json({ error: 'Elegí una contraseña nueva de al menos 14 caracteres y hasta 72 bytes.' })
  }
  try {
    const { username } = req.admin
    const { rows: [account] } = await pool.query('SELECT password_hash FROM panel_accounts WHERE username = $1', [username])
    if (!account || !(await bcrypt.compare(currentPassword, account.password_hash))) {
      return res.status(401).json({ error: 'La contraseña actual es incorrecta.' })
    }
    const nextHash = await bcrypt.hash(newPassword, 12)
    const { rowCount } = await pool.query(`
      WITH changed AS (
        UPDATE panel_accounts SET password_hash = $2, credential_version = credential_version + 1
        WHERE username = $1 AND password_hash = $3 RETURNING username
      ), removed AS (
        DELETE FROM panel_sessions WHERE username IN (SELECT username FROM changed)
      ) SELECT username FROM changed
    `, [username, nextHash, account.password_hash])
    if (!rowCount) return res.status(409).json({ error: 'La contraseña cambió. Volvé a iniciar sesión.' })
    return res.json({ success: true })
  } catch {
    return unavailable(res)
  }
})

module.exports = { router, requirePanel, legacyOnly, managePanelAccounts, isActive }
