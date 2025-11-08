// Lightweight wrapper around Google Identity Services and access token retrieval.
// You need to provide your OAuth Client ID in the README steps.

let clientId = null
let tokenResponse = null
let userProfile = null

export function initGSI(onUserChanged) {
  // Read CLIENT_ID from window to avoid bundling secrets.
  clientId = window.__GOOGLE_CLIENT_ID || null
  if (!clientId) {
    console.warn('No Google Client ID configured. See README to set window.__GOOGLE_CLIENT_ID')
  }

  // Initialize the GSI token client for OAuth 2.0
  window.gisTokenClient = window.google && window.google.accounts && window.google.accounts.oauth2 ? null : null

  // Use the new Google Identity Services "google.accounts.oauth2" for tokens
  if (window.google && window.google.accounts && window.google.accounts.id) {
    // Configure automatic ID token callback (for profile info)
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: (resp) => {
        try {
          const decoded = parseJwt(resp.credential)
          userProfile = {
            name: decoded.name,
            email: decoded.email,
            picture: decoded.picture
          }
          if (onUserChanged) onUserChanged(userProfile)
        } catch (e) {
          console.error('Failed to parse ID token', e)
        }
      }
    })

    // Optionally render a One Tap or button elsewhere; we'll do manual flow in code
  }
}

export function signIn() {
  return new Promise((resolve, reject) => {
    if (!window.google || !window.google.accounts || !clientId) {
      return reject(new Error('Google Identity Services not initialized or client ID missing'))
    }

    // Create an OAuth2 token client
    const tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: 'https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.readonly',
      callback: (resp) => {
        if (resp.error) return reject(resp)
        tokenResponse = resp
        resolve(resp)
      }
    })

    // request access token (shows consent screen)
    tokenClient.requestAccessToken()
  })
}

export function getAccessToken() {
  return tokenResponse ? tokenResponse.access_token : null
}

export function signOut() {
  tokenResponse = null
  userProfile = null
  // No server-side revocation; for client-only, removing local references is enough
}

function parseJwt (token) {
  const base64Url = token.split('.')[1]
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
  const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
    return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
  }).join(''))

  return JSON.parse(jsonPayload)
}
