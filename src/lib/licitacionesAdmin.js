import { clearPanelSession, getPanelSession, loginPanel, panelHeaders } from './panelAuth'

const API = '/api/licitaciones'
const PANEL = 'licitaciones'
export const getStoredToken = () => getPanelSession(PANEL)?.token
export const clearStoredToken = () => clearPanelSession(PANEL)
const authHeader = () => panelHeaders(PANEL)
export const loginAdmin = (username, password) => loginPanel(PANEL, username, password, '/api/auth/login')

export async function listLicitaciones({ includeDeleted = false } = {}) {
  const query = includeDeleted ? '?includeDeleted=true' : ''
  const res = await fetch(`${API}${query}`, { headers: authHeader() })
  if (res.status === 401) return { items: [], unauthorized: true }
  if (!res.ok) throw new Error('Error al listar licitaciones')
  const data = await res.json()
  return { items: data.items || [] }
}

// ─── Crear (multipart con PDF opcional) ───────────────────────────────
// Devuelve la fila creada. El backend devuelve { error } con status 400/409
// si algo falla.
export async function createLicitacion({ codigo, tipo, fechaPublicacion, descripcion, pdf }) {
  const form = new FormData()
  form.append('codigo', codigo)
  form.append('tipo', tipo)
  form.append('fechaPublicacion', fechaPublicacion)
  form.append('descripcion', descripcion)
  if (pdf) form.append('pdf', pdf)

  const res = await fetch(API, {
    method: 'POST',
    headers: authHeader(), // NO seteamos Content-Type: el browser lo hace con boundary
    body: form,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Error ${res.status}`)
  return data
}

// ─── Editar (multipart con PDF opcional) ──────────────────────────────
export async function updateLicitacion(id, { codigo, tipo, fechaPublicacion, descripcion, pdf }) {
  const form = new FormData()
  if (codigo !== undefined) form.append('codigo', codigo)
  if (tipo !== undefined) form.append('tipo', tipo)
  if (fechaPublicacion !== undefined) form.append('fechaPublicacion', fechaPublicacion)
  if (descripcion !== undefined) form.append('descripcion', descripcion)
  if (pdf) form.append('pdf', pdf)

  const res = await fetch(`${API}/${id}`, {
    method: 'PUT',
    headers: authHeader(),
    body: form,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Error ${res.status}`)
  return data
}

// ─── Soft delete ──────────────────────────────────────────────────────
export async function deleteLicitacion(id) {
  const res = await fetch(`${API}/${id}`, {
    method: 'DELETE',
    headers: authHeader(),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Error ${res.status}`)
  return data
}

// ─── Restore (revierte soft delete) ───────────────────────────────────
export async function restoreLicitacion(id) {
  const res = await fetch(`${API}/${id}/restore`, {
    method: 'POST',
    headers: authHeader(),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Error ${res.status}`)
  return data
}
