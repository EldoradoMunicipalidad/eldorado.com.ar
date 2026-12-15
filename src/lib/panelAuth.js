import { useEffect, useState } from 'react'

const API = '/api/panel-access'
const sessionKey = (panel) => `panel-session:${panel}`

export function getPanelSession(panel) {
  try {
    return JSON.parse(sessionStorage.getItem(sessionKey(panel))) || null
  } catch {
    return null
  }
}

export function storePanelSession(panel, { username, token }) {
  sessionStorage.setItem(sessionKey(panel), JSON.stringify({ username, token }))
}

export function panelHeaders(panel) {
  const token = getPanelSession(panel)?.token
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export function clearPanelSession(panel) {
  const token = getPanelSession(panel)?.token
  sessionStorage.removeItem(sessionKey(panel))
  if (token?.startsWith('panel_')) {
    void fetch(`${API}/${panel}/logout`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, keepalive: true }).catch(() => {})
  }
}

export async function getPanelAccessStatus() {
  const res = await fetch(`${API}/status`, { cache: 'no-store' })
  if (!res.ok) throw new Error('No se pudo consultar el estado de los accesos.')
  return res.json()
}

export function useLegacyPanelLogin() {
  const [allowed, setAllowed] = useState(false)
  useEffect(() => {
    let mounted = true
    getPanelAccessStatus().then(({ active }) => { if (mounted) setAllowed(!active) }).catch(() => {})
    return () => { mounted = false }
  }, [])
  return allowed
}

export async function loginPanel(panel, username, password, legacyUrl) {
  const options = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  }
  try {
    let res = await fetch(`${API}/${panel}/login`, options)
    let data = await res.json().catch(() => ({}))
    if (res.status === 409 && data.legacy && legacyUrl) {
      res = await fetch(legacyUrl, options)
      data = await res.json().catch(() => ({}))
      if (res.ok && data.authenticated && !data.token && panel === 'habilitaciones') data.token = `${username}:${password}`
    }
    if (!res.ok || !data.authenticated || !data.token) {
      return { ok: false, error: data.error || 'No se pudo iniciar sesión.' }
    }
    const session = { username: data.username || username, token: data.token }
    storePanelSession(panel, session)
    return { ok: true, username: session.username }
  } catch {
    return { ok: false, error: 'No se pudo conectar al servidor.' }
  }
}
