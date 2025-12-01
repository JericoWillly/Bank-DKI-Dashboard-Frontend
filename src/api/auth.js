import axios from 'axios'

const API = axios.create({
  baseURL: 'http://localhost:3000',
})

// Interceptor: menambahkan token Authorization ke setiap request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auth API
export const loginUser = (credentials) => API.post('/auth/login', credentials)
export const registerUser = (data) => API.post('/auth/register', data)

export default API
