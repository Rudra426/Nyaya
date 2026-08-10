// Central axios client. Backend base URL proxied via vite.config.js in dev.
import axios from 'axios'

const api = axios.create({
  baseURL: '/api/v1',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('dcm_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const CasesAPI = {
  list: () => api.get('/cases/'),
  get: (cnr) => api.get(`/cases/${cnr}`),
  create: (payload) => api.post('/cases/', payload),
  events: (cnr) => api.get(`/cases/${cnr}/events`),
  updateStage: (cnr, stage) => api.put(`/cases/${cnr}/stage`, null, { params: { stage } }),
}

export const TracksAPI = {
  list: () => api.get('/tracks/'),
  classify: (cnr) => api.post(`/tracks/${cnr}/classify`),
  override: (cnr, newTrack, actorId) =>
    api.put(`/tracks/${cnr}/override`, null, { params: { new_track: newTrack, actor_id: actorId } }),
  explain: (cnr) => api.get(`/tracks/${cnr}/explain`),
}

export const ScheduleAPI = {
  run: () => api.post('/schedule/run'),
  hearings: () => api.get('/schedule/hearings'),
  conflicts: () => api.get('/schedule/conflicts'),
  rescheduleHearing: (hearingId, newDate) => 
    api.put(`/schedule/hearings/${hearingId}`, { new_date: newDate }),
}

export const AnalyticsAPI = {
  pendency: () => api.get('/analytics/pendency'),
  trackDistribution: () => api.get('/analytics/track-distribution'),
  slaBreaches: () => api.get('/analytics/sla-breaches'),
  judgeLoad: () => api.get('/analytics/judge-load'),
}

export const AuthAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  signup: (email, password, role) =>
    api.post('/auth/signup', null, { params: { email, password, role } }),
}

export default api
