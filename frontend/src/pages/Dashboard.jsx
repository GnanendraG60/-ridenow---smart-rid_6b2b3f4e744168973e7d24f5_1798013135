import React, { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { UserDataContext } from '../context/UserContext'

const api = (method, url, data) => axios({
  method, data,
  url: `${import.meta.env.VITE_BASE_URL}/admin/${url}`,
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
})
const empty = { busId: '', routeId: '', departure: '', fare: '' }
const box = 'border rounded-xl p-3 text-sm'

const Dashboard = () => {
  const { user } = useContext(UserDataContext)
  const isAdmin = user.role === 'admin'
  const [drivers, setDrivers] = useState([])
  const [trips, setTrips] = useState([])
  const [fleet, setFleet] = useState({ buses: [], routes: [] })
  const [extra, setExtra] = useState({ name: '', totalSeats: 32, from: '', to: '' })
  const [form, setForm] = useState(empty)
  const [error, setError] = useState('')

  const load = async () => {
    if (isAdmin) setDrivers((await api('get', 'drivers')).data)
    setFleet({ buses: (await api('get', 'buses')).data, routes: (await api('get', 'routes')).data })
    setTrips((await api('get', 'trips')).data)
  }
  const run = async (action) => {
    setError('')
    try { await action(); await load() } catch (err) { setError(err.response?.data?.message || 'Something went wrong') }
  }
  useEffect(() => { run(async () => {}) }, [])

  const addTrip = (e) => {
    e.preventDefault()
    run(async () => {
      await api('post', 'trips', { ...form, departure: new Date(form.departure).toISOString() })
      setForm(empty)
    })
  }

  return (
    <div className='max-w-lg mx-auto p-4 space-y-3'>
      <Link to='/home' className='text-sm text-gray-500'>← Home</Link>
      <h1 className='text-xl font-bold'>{isAdmin ? 'Admin' : 'Bus Operator'} Dashboard</h1>
      {error && <p className='text-red-500 text-sm'>{error}</p>}
      {isAdmin && <h2 className='font-bold'>Drivers</h2>}
      {drivers.map(d => (
        <div key={d._id} className={box}>
          <b>{d.fullname.firstname}</b> · {d.email}<br />
          Licence: {d.licenseNumber || 'not given'} · {d.vehicle.vehicleType} {d.vehicle.plate}
          <button className='ml-2 text-blue-600' onClick={() => run(() => api('patch', `drivers/${d._id}`, { approved: !d.approved }))}>
            {d.approved ? 'Revoke' : 'Approve'}
          </button>
        </div>
      ))}
      {[['buses', ['name', 'totalSeats']], ['routes', ['from', 'to']]].map(([kind, keys]) => (
        <div key={kind} className='space-y-2'>
          <h2 className='font-bold capitalize'>{kind}</h2>
          {keys.map(k => <input key={k} className='border rounded-xl p-2 w-full' placeholder={k} value={extra[k]}
            onChange={(e) => setExtra({ ...extra, [k]: e.target.value })} />)}
          <button className={box} onClick={() => run(() => api('post', kind, extra))}>Add</button>
          {fleet[kind].map(x => (
            <div key={x._id} className={box}>
              {kind === 'buses' ? `${x.name} (${x.totalSeats} seats)` : `${x.from} → ${x.to}`}
              <button className='ml-2 text-red-500' onClick={() => run(() => api('delete', `${kind}/${x._id}`))}>Delete</button>
            </div>
          ))}
        </div>
      ))}
      <h2 className='font-bold'>Schedules</h2>
      <form onSubmit={addTrip} className='space-y-2'>
        {[['busId', 'buses'], ['routeId', 'routes']].map(([key, kind]) => (
          <select key={key} required className={`${box} w-full`} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })}>
            <option value=''>Choose from {kind}</option>
            {fleet[kind].map(x => <option key={x._id} value={x._id}>{x.name || `${x.from} → ${x.to}`}</option>)}
          </select>
        ))}
        <input required type='datetime-local' className={`${box} w-full`} value={form.departure} onChange={(e) => setForm({ ...form, departure: e.target.value })} />
        <input required type='number' placeholder='fare' className={`${box} w-full`} value={form.fare} onChange={(e) => setForm({ ...form, fare: e.target.value })} />
        <button className='w-full bg-black text-white rounded-xl p-3'>Add schedule</button>
      </form>
      {trips.map(t => (
        <div key={t._id} className={box}>
          {t.busName}: {t.from} → {t.to} · {new Date(t.departure).toLocaleString()} · ₹{t.fare}
          <button className='ml-2 text-red-500' onClick={() => run(() => api('delete', `trips/${t._id}`))}>Delete</button>
        </div>
      ))}
    </div>
  )
}

export default Dashboard
