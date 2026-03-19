import axios from 'axios'

// In production nginx proxies /api/ → main_api:5000
// In dev set VITE_API_URL or it falls back to /api
const BASE_URL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Auth
export const signin = (username, password) =>
  api.post('/users/signin', { username, password }).then(r => r.data)

export const signout = (session) =>
  api.post('/users/signout', { session }).then(r => r.data)

// Devices
export const getDevices = (user_session) =>
  api.post('/devices/get', { user_session }).then(r => r.data)

export const getLastData = (user_session, device_id) =>
  api.post('/devices/get_last_data', { user_session, device_id }).then(r => r.data)

// Data
export const getDataByDevice = (user_session, device_id, filters = {}, limit = 100, offset = 0) =>
  api.post('/data/get-by-device', { user_session, device_id, filters, limit, offset }).then(r => r.data)

export const getStats = (user_session, device_id = null) => {
  const body = { user_session }
  if (device_id) body.device_id = device_id
  return api.post('/data/stats', body).then(r => r.data)
}

export const getData = (user_session, filters = {}, limit = 100, offset = 0) =>
  api.post('/data/get', { user_session, filters, limit, offset }).then(r => r.data)
