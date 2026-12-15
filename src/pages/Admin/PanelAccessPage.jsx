import { useEffect, useState } from 'react'
import panels from '../../../server/panels.json'
import { clearPanelSession, getPanelAccessStatus, loginPanel, panelHeaders } from '../../lib/panelAuth'

const fieldClass = 'w-full rounded-lg border border-slate-300 px-3 py-2'
const buttonClass = 'rounded-lg bg-sky-700 px-4 py-2 font-semibold text-white disabled:opacity-50'
const initialAccounts = () => Object.keys(panels).map((panel) => ({ panel, username: panel, password: '' }))

async function submit(path, data, headers) {
  const response = await fetch(`/api/panel-access/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(data),
  })
  const result = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(result.error || 'No se pudo guardar el cambio.')
  return result
}

function ActivationForm({ onActivate }) {
  const [accounts, setAccounts] = useState(initialAccounts)
  const [setupKey, setSetupKey] = useState('')
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState('')

  function update(panel, field, value) {
    setSaved(false)
    setCopied('')
    setAccounts((list) => list.map((account) => account.panel === panel ? { ...account, [field]: value } : account))
  }

  function generatePasswords() {
    setSaved(false)
    setCopied('')
    setAccounts((list) => list.map((account) => ({
      ...account,
      password: Array.from(crypto.getRandomValues(new Uint8Array(20)), (byte) => byte.toString(16).padStart(2, '0')).join(''),
    })))
  }

  async function copyPassword(account) {
    try {
      await navigator.clipboard.writeText(account.password)
      setCopied(account.panel)
    } catch {
      setError('El navegador no permitió copiar la contraseña. Podés escribir una propia.')
    }
  }

  async function activate(event) {
    event.preventDefault()
    if (!saved || busy) return
    setBusy(true)
    setError('')
    try {
      await submit('activate', { setupKey, accounts })
      setSetupKey('')
      setAccounts(initialAccounts())
      onActivate()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={activate} className="space-y-6">
      <p>Asigná una cuenta diferente a cada panel. Al activar, las cuentas compartidas dejarán de funcionar para estos paneles.</p>
      <fieldset disabled={busy} className="space-y-5">
        <label className="block">
          <span className="mb-1 block font-semibold">Clave de activación</span>
          <input className={fieldClass} type="password" autoComplete="off" value={setupKey} onChange={(e) => setSetupKey(e.target.value)} required />
        </label>
        <button type="button" className="rounded-lg border border-sky-700 px-4 py-2 font-semibold text-sky-800" onClick={generatePasswords}>
          Generar contraseñas distintas
        </button>
        <div className="grid gap-4 md:grid-cols-2">
          {accounts.map((account) => (
            <fieldset key={account.panel} className="space-y-2 rounded-xl border border-slate-200 p-4">
              <legend className="px-1 font-semibold">{panels[account.panel]}</legend>
              <label className="block">Usuario
                <input className={fieldClass} pattern="[a-z0-9][a-z0-9._\-]{2,39}" autoComplete="off" value={account.username} onChange={(e) => update(account.panel, 'username', e.target.value)} required />
              </label>
              <label className="block">Contraseña nueva
                <input className={fieldClass} type="password" autoComplete="new-password" minLength={14} maxLength={72} value={account.password} onChange={(e) => update(account.panel, 'password', e.target.value)} required />
              </label>
              {account.password && (
                <button type="button" className="text-sm text-sky-800 underline" onClick={() => copyPassword(account)}>
                  {copied === account.panel ? 'Contraseña copiada' : 'Copiar contraseña'}
                </button>
              )}
            </fieldset>
          ))}
        </div>
        <p className="text-sm text-slate-700">Usá 14 caracteres o más y una contraseña distinta para cada cuenta.</p>
        <label className="flex items-center gap-2">
          <input type="checkbox" required checked={saved} onChange={(e) => setSaved(e.target.checked)} />
          Guardé las 12 cuentas en un gestor de contraseñas.
        </label>
        {error && <p role="alert" className="text-red-700">{error}</p>}
        <button className={buttonClass} disabled={!saved || busy}>{busy ? 'Activando…' : 'Activar los accesos independientes'}</button>
      </fieldset>
    </form>
  )
}

function PasswordForm() {
  const [panel, setPanel] = useState('home')
  const [notice, setNotice] = useState(null)
  const [busy, setBusy] = useState(false)

  async function updatePassword(event) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const { username, currentPassword, newPassword } = Object.fromEntries(new FormData(form))
    setBusy(true)
    setNotice(null)
    try {
      const access = await loginPanel(panel, username.trim(), currentPassword)
      if (!access.ok) throw new Error(access.error)
      await submit(`${panel}/password`, { currentPassword, newPassword }, panelHeaders(panel))
      clearPanelSession(panel)
      form.reset()
      setNotice({ message: 'Contraseña actualizada. Volvé a ingresar con la nueva contraseña.' })
    } catch (err) {
      setNotice({ message: err.message, error: true })
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={updatePassword} className="max-w-xl space-y-4">
      <h2 className="text-xl font-semibold">Cambiar contraseña de un panel</h2>
      <label className="block">Panel
        <select className={fieldClass} value={panel} onChange={(e) => setPanel(e.target.value)}>
          {Object.entries(panels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      <label className="block">Usuario<input name="username" className={fieldClass} required autoComplete="username" /></label>
      <label className="block">Contraseña actual<input name="currentPassword" className={fieldClass} type="password" required autoComplete="current-password" /></label>
      <label className="block">Contraseña nueva<input name="newPassword" className={fieldClass} type="password" required minLength={14} maxLength={72} autoComplete="new-password" /></label>
      {notice && <p role={notice.error ? 'alert' : 'status'} className={notice.error ? 'text-red-700' : 'text-green-800'}>{notice.message}</p>}
      <button className={buttonClass} disabled={busy}>{busy ? 'Guardando…' : 'Cambiar contraseña'}</button>
    </form>
  )
}

export default function PanelAccessPage() {
  const [status, setStatus] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    getPanelAccessStatus().then((value) => { if (alive) setStatus(value) })
      .catch((err) => { if (alive) setError(err.message) })
    return () => { alive = false }
  }, [])

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-6 py-12">
      <h1 className="text-3xl font-bold text-slate-900">Accesos a los paneles municipales</h1>
      {error && <p role="alert">{error}</p>}
      {!status && !error && <p>Cargando…</p>}
      {status?.active && <PasswordForm />}
      {status?.setupAvailable && !status?.active && <ActivationForm onActivate={() => setStatus({ active: true })} />}
      {status && !status.active && !status.setupAvailable && <p>La activación todavía no está habilitada.</p>}
    </main>
  )
}
