import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

const api = (method, url, extra) => axios({
  method,
  url: `${import.meta.env.VITE_BASE_URL}/buses/${url}`,
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
  ...extra
})
const when = (d) => new Date(d).toLocaleString()
const input = 'w-full border rounded-xl p-3'

const Bus = () => {
  const [query, setQuery] = useState({ from: '', to: '', date: '' })
  const [trips, setTrips] = useState(null)
  const [trip, setTrip] = useState(null)
  const [seats, setSeats] = useState([])
  const [bookings, setBookings] = useState([])
  const [message, setMessage] = useState('')
  const [routes, setRoutes] = useState([])
  const [promo, setPromo] = useState('')
  const [busy, setBusy] = useState(false)

  const fail = (err) => setMessage(err.response?.data?.message || 'Something went wrong')
  const loadBookings = () => api('get', 'bookings').then(r => setBookings(r.data)).catch(fail)
  useEffect(() => { loadBookings(); api('get', 'routes').then(r => setRoutes(r.data)).catch(fail) }, [])

  const search = async () => {
    setTrip(null)
    setSeats([])
    try { setTrips((await api('get', 'search', { params: query })).data) } catch (err) { fail(err) }
  }

  const book = async () => {
    setBusy(true)
    try {
      await api('post', 'book', { data: { tripId: trip._id, seats, promo } })
      setMessage('Booked! Pay when you board.')
      await Promise.all([search(), loadBookings()])
    } catch (err) { fail(err) }
    setBusy(false)
  }

  const cancel = async (bookingId) => {
    try {
      await api('post', 'cancel', { data: { bookingId } })
      setTrips(null)
      setTrip(null)
      loadBookings()
    } catch (err) { fail(err) }
  }

  const toggle = (n) => setSeats(seats.includes(n) ? seats.filter(s => s !== n) : [...seats, n].slice(0, 6))

  return (
    <div className='max-w-lg mx-auto p-4 space-y-3'>
      <Link to='/home' className='text-sm text-gray-500'>← Home</Link>
      <header className='bg-black text-white rounded-2xl p-4'>
        <h1 className='text-xl font-bold'><i className='ri-bus-2-line'></i> RideNow Bus Booking</h1>
        <p className='text-sm text-gray-300'>Search a route, pick your seats and book.</p>
      </header>
      <form className='space-y-2' onSubmit={(e) => { e.preventDefault(); setMessage(''); search() }}>
        {['from', 'to', 'date'].map(key => (
          <input key={key} list={key} required className={input} placeholder={key} type={key === 'date' ? 'date' : 'text'}
            value={query[key]} onChange={(e) => setQuery({ ...query, [key]: e.target.value })} />
        ))}
        {['from', 'to'].map(k => (
          <datalist key={k} id={k}>{[...new Set(routes.map(r => r._id[k]))].map(v => <option key={v} value={v} />)}</datalist>
        ))}
        <button className='w-full bg-black text-white rounded-xl p-3'>Search buses</button>
      </form>
      {message && <p className='text-sm text-blue-600'>{message}</p>}
      {trips?.length === 0 && <p>No buses found.</p>}
      {trips?.map(t => (
        <button key={t._id} className='block w-full text-left border rounded-xl p-3' onClick={() => { setTrip(t); setSeats([]) }}>
          <b>{t.busName}</b> · ₹{t.fare}<br />{when(t.departure)} · {t.totalSeats - t.bookedSeats.length} seats left
        </button>
      ))}
      {trip && (
        <div className='space-y-2'>
          <div className='grid grid-cols-4 gap-2'>
            {Array.from({ length: trip.totalSeats }, (_, i) => i + 1).map(n => (
              <button key={n} disabled={trip.bookedSeats.includes(n)} onClick={() => toggle(n)}
                className={`p-2 rounded-lg border disabled:bg-gray-300 ${seats.includes(n) ? 'bg-green-500 text-white' : ''}`}>{n}</button>
            ))}
          </div>
          <input className={input} placeholder='Promo code (optional)' value={promo} onChange={(e) => setPromo(e.target.value)} />
          <button disabled={busy || !seats.length} onClick={book} className='w-full bg-green-600 text-white rounded-xl p-3 disabled:opacity-50'>
            Book {seats.length} seat(s) · ₹{seats.length * trip.fare}
          </button>
        </div>
      )}
      <h2 className='font-bold pt-4'>My bookings</h2>
      {bookings.map(b => (
        <div key={b._id} className='border rounded-xl p-3 text-sm capitalize'>
          {b.trip?.from} → {b.trip?.to} · {b.trip && when(b.trip.departure)}<br />
          Seats {b.seats.join(', ')} · ₹{b.amount} · {b.status}
          {b.status === 'confirmed' && new Date(b.trip?.departure) > new Date() && (
            <button className='ml-2 text-red-500' onClick={() => cancel(b._id)}>Cancel</button>
          )}
        </div>
      ))}
    </div>
  )
}

export default Bus
