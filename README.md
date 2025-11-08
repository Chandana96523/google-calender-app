# Google Calendar React (client-side)

This is a small demo React app (Vite) showing how to sign in with Google (Google Identity Services) and read/create/delete events in your primary Google Calendar using the Google Calendar REST API.

Important: this is a client-only demo. For production apps you should use a proper backend to store tokens and refresh them securely.

## What this implements
- Sign in with Google using Google Identity Services (OAuth 2.0 token client)
- List events from the primary calendar
- Create events by selecting a date range in the calendar UI
- Delete events by clicking an event
- Uses FullCalendar for the calendar UI

## Setup
1. Install dependencies

```powershell
cd c:\Users\keert\OneDrive\Desktop\project\google-calendar-react
npm install
```

2. Create OAuth Client ID
- Go to https://console.cloud.google.com/apis/credentials
- Create a new OAuth 2.0 Client ID of type "Web application"
- Add `http://localhost:5173` (Vite dev) to the Authorized JavaScript origins
- Copy the Client ID

3. Provide the Client ID to the app
Open `index.html` and add a small inline script before the app script to set the client id, e.g.:

```html
<script>
  window.__GOOGLE_CLIENT_ID = 'YOUR_CLIENT_ID_HERE'
</script>
```

4. Run the dev server

```powershell
npm run dev
```

5. Use the app
- Click "Sign in with Google" and complete the consent screen.
- After granting access, your calendar events should load.
- Select a date/time range to create a new event, click an event to delete it.

## Notes and limitations
- This example uses client-side token flow. Tokens are stored only in memory and will be lost on refresh.
- No server-side token refresh is implemented. For long-lived apps, implement a backend to manage tokens.
- The Google Identity Services APIs and recommended flows evolve; consult Google's docs if you see deprecation warnings.

## Files of interest
- `src/googleAuth.js` — minimal wrapper around Google Identity Services token client
- `src/CalendarView.jsx` — FullCalendar integration and Calendar REST API calls
- `index.html` — includes the Google Identity Services script and where to set the client ID

If you'd like, I can also:
- Wire a small Node backend to do proper OAuth code exchange and token refresh
- Add tests, CI, or package this into a deployable demo
