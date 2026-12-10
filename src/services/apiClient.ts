import axios from 'axios'

const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, '')

export const apiClient = axios.create({
  baseURL: configuredBaseUrl || '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
})
