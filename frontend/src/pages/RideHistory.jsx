import React, { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import axios from 'axios'

const RideHistory = () => {
  const navigate = useNavigate()
  const isCaptain = useLocation().pathname.startsWith('/captain')
  const [rides, setRides] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    axios.get(`${import.meta.env.VITE_BASE_URL}/${isCaptain ? 'captains' : 'users'}/history`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
      .then(res => setRides(res.data))
      .catch(() => setError('Could not load your rides. Please try again.'))
  }, [isCaptain])

  return (
    <div className='min-h-screen bg-gray-50 p-4'>
      <div className='max-w-lg mx-auto space-y-3'>
        <button onClick={() => navigate(-1)} className='text-sm text-gray-600'>← Back</button>
        <h1 className='text-xl font-bold'>Ride History</h1>
        {error && <p className='text-red-500 text-sm'>{error}</p>}
        {!error && !rides && <p className='text-gray-400 text-sm'>Loading...</p>}
        {rides?.length === 0 && <p className='text-gray-400 text-sm'>No rides yet.</p>}
        {rides?.map(ride => {
          const other = isCaptain ? ride.user : ride.captain
          return (
            <div key={ride._id} className='bg-white rounded-2xl p-4 border border-gray-100 text-sm'>
              <div className='flex justify-between font-bold'>
                <span>₹{ride.fare}</span>
                <span className={ride.status === 'completed' ? 'text-green-600' : 'text-red-500'}>{ride.status}</span>
              </div>
              <p className='mt-2'>From: {ride.pickup}</p>
              <p>To: {ride.destination}</p>
              <p className='text-gray-400 text-xs mt-2'>
                {ride.createdAt && new Date(ride.createdAt).toLocaleString()}
                {other?.fullname && ` · ${other.fullname.firstname}`}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default RideHistory
