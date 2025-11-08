import React, { useEffect, useState, useRef } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'

function isoDate(date) {
  return new Date(date).toISOString()
}

export default function CalendarView({ token }) {
  const [events, setEvents] = useState([])
  const calendarRef = useRef(null)

  useEffect(() => {
    if (token) loadEvents()
  }, [token])

  async function loadEvents() {
    try {
      const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=250', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      const data = await res.json()
      if (data.items) {
        const mapped = data.items.map(ev => ({
          id: ev.id,
          title: ev.summary || '(no title)',
          start: ev.start?.dateTime || ev.start?.date,
          end: ev.end?.dateTime || ev.end?.date
        }))
        setEvents(mapped)
      } else {
        setEvents([])
      }
    } catch (err) {
      console.error('Failed to load events', err)
    }
  }

  async function handleDateSelect(selectionInfo) {
    const title = prompt('Event title')
    if (!title) return

    const event = {
      summary: title,
      start: { dateTime: selectionInfo.startStr },
      end: { dateTime: selectionInfo.endStr }
    }

    try {
      const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(event)
      })
      const created = await res.json()
      // Refresh events
      loadEvents()
      alert('Event created')
    } catch (err) {
      console.error('Failed to create event', err)
      alert('Failed to create event')
    }
  }

  async function handleEventClick(clickInfo) {
    if (!confirm(`Delete event '${clickInfo.event.title}'?`)) return
    try {
      await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${clickInfo.event.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      clickInfo.event.remove()
      alert('Event deleted')
    } catch (err) {
      console.error('Failed to delete', err)
    }
  }

  return (
    <div className="calendar-container">
      {!token && <p>Please sign in to load your calendar.</p>}

      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        headerToolbar={{ left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,timeGridDay' }}
        selectable={true}
        select={handleDateSelect}
        events={events}
        eventClick={handleEventClick}
        ref={calendarRef}
        height={600}
      />
    </div>
  )
}
