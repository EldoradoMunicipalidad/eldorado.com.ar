import { clearPanelSession, getPanelSession, loginPanel, panelHeaders } from './panelAuth'

export const loginCmsAdmin = (panel, username, password) => loginPanel(panel, username, password, '/api/auth/login')
export const getCmsToken = (panel) => getPanelSession(panel)?.token
export const getCmsUsername = (panel) => getPanelSession(panel)?.username || ''
export const cmsAuthHeaders = panelHeaders
export const clearCmsAuth = clearPanelSession
