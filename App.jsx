import React, { useEffect, useState } from 'react'
import CalendarView from './CalendarView'
import { initGSI, signIn, signOut, getAccessToken } from './googleAuth'

export default function App() {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)

  useEffect(() => {
    initGSI((profile) => {
      setUser(profile)
    })
  }, [])

  async function handleSignIn() {
    try {
      await signIn()
      const t = getAccessToken()
      setToken(t)
      // fetch a basic profile from ID token if needed
      const idToken = window.googleAccountsId?.idToken || null
      // We rely on the GSI callback to set user profile in initGSI
    } catch (err) {
      console.error('Sign-in failed', err)
    }
  }

  function handleSignOut() {
    signOut()
    setUser(null)
    setToken(null)
  }

  return (
    <div className="app">
      <header>
        <h1>Google Calendar React</h1>
        <div className="auth">
          {user ? (
            <>
              <img src={user.picture} alt="avatar" className="avatar" />
              <span>{user.name}</span>
              <button onClick={handleSignOut}>Sign out</button>
            </>
          ) : (
            // Google-styled sign-in button that calls the token flow
            <button className="google-btn" onClick={handleSignIn}>
              <span className="google-icon" aria-hidden>
                <svg viewBox="0 0 533.5 544.3" width="18" height="18" xmlns="http://www.w3.org/2000/svg">
                  <path d="M533.5 278.4c0-18.5-1.5-36.3-4.3-53.6H272v101.4h146.9c-6.3 34.3-25 63.4-53.4 83v68h86.3c50.4-46.5 81.7-114.7 81.7-198.8z" fill="#4285F4"/>
                  <path d="M272 544.3c72.6 0 133.6-24.1 178.1-65.3l-86.3-68c-24 16.1-54.6 25.6-91.8 25.6-70.6 0-130.4-47.7-151.9-111.6H31.4v69.9C75.9 486.9 168.8 544.3 272 544.3z" fill="#34A853"/>
                  <path d="M120.1 323.7c-10.6-31.3-10.6-64.9 0-96.2V157.6H31.4c-39.2 76.5-39.2 167.1 0 243.6l88.7-77.5z" fill="#FBBC05"/>
                  <path d="M272 109.7c39.5 0 75 13.6 103 40.5l77.4-77.4C405.6 24.4 344.6 0 272 0 168.8 0 75.9 57.4 31.4 142.7l88.7 69.9C141.6 157.4 201.4 109.7 272 109.7z" fill="#EA4335"/>
                </svg>
              </span>
              <span className="btn-text">Sign in with Google</span>
            </button>
          )}
        </div>
      </header>

      <main>
        <CalendarView token={token} />
      </main>

      <footer>
        <small>Client-only demo using Google Identity Services and Calendar REST API</small>
      </footer>
    </div>
  )
}
