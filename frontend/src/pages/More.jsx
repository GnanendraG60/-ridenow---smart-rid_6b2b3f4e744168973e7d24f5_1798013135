import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const api = (method, url, data) => axios({
  method, data, url: `${import.meta.env.VITE_BASE_URL}/extras/${url}`,
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
}).then(r => r.data)
const btn = 'border rounded-lg px-3 py-1 text-sm'

const More = () => {
  const navigate = useNavigate()
  const [me, setMe] = useState(null)
  const [admin, setAdmin] = useState(null)
  const [chat, setChat] = useState([])
  const [text, setText] = useState('')
  const [promo, setPromo] = useState({ code: '', percent: 10 })
  const [note, setNote] = useState('')
  const fail = (e) => setNote(e.response?.data?.message || 'Something went wrong')
  const load = () => api('get', 'me').then(d => {
    setMe(d)
    if (d.role === 'admin') api('get', 'admin').then(setAdmin).catch(fail)
  }).catch(fail)
  useEffect(() => { load() }, [])

  const active = me?.rides.find(r => ['accepted', 'ongoing'].includes(r.status))
  useEffect(() => {
    if (!active) return
    const get = () => api('get', `chat/${active._id}`).then(setChat).catch(() => {})
    get()
    const timer = setInterval(get, 4000)
    return () => clearInterval(timer)
  }, [active?._id])

  const invoice = (type, id) => api('get', `invoice/${type}/${id}`).then(body => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([body]))
    a.download = `invoice-${id}.txt`
    a.click()
  }).catch(fail)
  const sos = () => {
    const send = (location) => api('post', 'sos', { location }).then(d => setNote(d.message)).catch(fail)
    navigator.geolocation.getCurrentPosition(p => send(`${p.coords.latitude},${p.coords.longitude}`), () => send('unknown'), { timeout: 5000 })
  }

  if (!me) return <p className='p-4'>{note || 'Loading...'}</p>
  return (
    <div className='max-w-lg mx-auto p-4 space-y-3'>
      <button className={btn} onClick={() => navigate(-1)}>← Back</button>
      <button className={`${btn} ml-2 bg-red-600 text-white`} onClick={sos}>SOS</button>
      {note && <p className='text-blue-600 text-sm'>{note}</p>}
      {me.role === 'captain' && (
        <button className={btn} onClick={() => api('patch', 'availability', { available: !me.available }).then(load).catch(fail)}>
          {me.available ? 'Go offline' : 'Go online'}
        </button>
      )}
      {active && <>
        <h2 className='font-bold'>Ride chat</h2>
        {chat.map(m => <p key={m._id} className='text-sm'><b>{m.from}:</b> {m.text}</p>)}
        <input className='border rounded-lg p-2' value={text} onChange={e => setText(e.target.value)} />
        <button className={btn} onClick={() => api('post', `chat/${active._id}`, { text }).then(m => { setChat(c => [...c, m]); setText('') }).catch(fail)}>Send</button>
      </>}
      <h2 className='font-bold'>Invoices</h2>
      {me.rides.filter(r => r.status === 'completed').map(r => <button key={r._id} className={`${btn} block`} onClick={() => invoice('ride', r._id)}>Ride to {r.destination} · ₹{r.fare}</button>)}
      {me.bookings.map(b => <button key={b._id} className={`${btn} block`} onClick={() => invoice('bus', b._id)}>Bus {b.trip?.from} → {b.trip?.to} · ₹{b.amount}</button>)}
      {admin && <>
        <h2 className='font-bold'>Reports</h2>
        <p>Rides: {admin.rides?.count || 0} · ₹{admin.rides?.total || 0}<br />Bus bookings: {admin.bus?.count || 0} · ₹{admin.bus?.total || 0}</p>
        <h2 className='font-bold'>Promo codes</h2>
        {admin.promos.map(p => <p key={p._id}>{p.code}: {p.percent}%</p>)}
        <input className='border rounded-lg p-2' placeholder='code' value={promo.code} onChange={e => setPromo({ ...promo, code: e.target.value })} />
        <input className='border rounded-lg p-2 w-20' type='number' value={promo.percent} onChange={e => setPromo({ ...promo, percent: e.target.value })} />
        <button className={btn} onClick={() => api('post', 'promos', promo).then(load).catch(fail)}>Add</button>
        <h2 className='font-bold'>SOS alerts</h2>
        {admin.alerts.map(a => <p key={a._id} className='text-sm'>{a.by} ({a.role}) at {a.location}</p>)}
        <h2 className='font-bold'>Users</h2>
        {admin.users.map(u => <p key={u._id} className='text-sm'>{u.email} · {u.role}</p>)}
      </>}
    </div>
  )
}

export default More
