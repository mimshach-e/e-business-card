import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1'

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor for token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const refreshToken = localStorage.getItem('refresh_token')
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refresh_token: refreshToken,
          })

          const { access_token, refresh_token } = response.data
          localStorage.setItem('access_token', access_token)
          localStorage.setItem('refresh_token', refresh_token)

          originalRequest.headers.Authorization = `Bearer ${access_token}`
          return api(originalRequest)
        }
      } catch (refreshError) {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        window.location.href = '/login'
      }
    }

    return Promise.reject(error)
  }
)

// Auth API
export const authApi = {
  register: (data: { email: string; password: string; full_name?: string }) =>
    api.post('/auth/register', data),
  
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login/json', data),
  
  getMe: () => api.get('/auth/me'),
  
  changePassword: (data: { current_password: string; new_password: string }) =>
    api.post('/auth/change-password', data),
}

// Profile API
export const profileApi = {
  list: () => api.get('/profiles'),
  
  get: (id: string) => api.get(`/profiles/${id}`),
  
  create: (data: ProfileData) => api.post('/profiles', data),
  
  update: (id: string, data: Partial<ProfileData>) =>
    api.put(`/profiles/${id}`, data),
  
  delete: (id: string) => api.delete(`/profiles/${id}`),
  
  uploadAvatar: (id: string, file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post(`/profiles/${id}/avatar`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}

// Card API
export const cardApi = {
  list: () => api.get('/cards'),
  
  get: (id: string) => api.get(`/cards/${id}`),
  
  getPublic: (slug: string) => api.get(`/cards/public/${slug}`),
  
  create: (data: CardData) => api.post('/cards', data),
  
  update: (id: string, data: Partial<CardData>) =>
    api.put(`/cards/${id}`, data),
  
  delete: (id: string) => api.delete(`/cards/${id}`),
  
  regenerateSlug: (id: string) => api.post(`/cards/${id}/regenerate-slug`),
}

// Export API
export const exportApi = {
  getQRCode: (cardId: string, options?: { size?: number; style?: string }) => {
    const params = new URLSearchParams()
    if (options?.size) params.append('size', options.size.toString())
    if (options?.style) params.append('style', options.style)
    return `${API_BASE_URL}/export/qr/${cardId}?${params.toString()}`
  },
  
  getPDF: (cardId: string) => `${API_BASE_URL}/export/pdf/${cardId}`,
  
  getPNG: (cardId: string, width?: number) => {
    const params = width ? `?width=${width}` : ''
    return `${API_BASE_URL}/export/png/${cardId}${params}`
  },
  
  getVCard: (cardId: string) => `${API_BASE_URL}/export/vcard/${cardId}`,
}

// Types
export interface ProfileData {
  name: string
  title?: string
  company?: string
  email?: string
  phone?: string
  website?: string
  address_line1?: string
  address_line2?: string
  city?: string
  state?: string
  postal_code?: string
  country?: string
  bio?: string
  avatar_url?: string
}

export interface CardData {
  profile_id: string
  card_name?: string
  template_id?: string
  design_data?: DesignData
  share_metadata?: ShareMetadata
  social_links?: SocialLinks
  is_public?: boolean
}

export interface DesignData {
  colors?: {
    primary?: string
    secondary?: string
    background?: string
    text?: string
    accent?: string
  }
  fonts?: {
    heading?: string
    body?: string
  }
  layout?: {
    style?: string
    showAvatar?: boolean
    showQRCode?: boolean
    showSocialIcons?: boolean
  }
  customCSS?: string
}

export interface ShareMetadata {
  allowDownload?: boolean
  showContactButton?: boolean
  passwordProtected?: boolean
  password?: string
  expiresAt?: string
}

export interface SocialLinks {
  linkedin?: string
  twitter?: string
  facebook?: string
  instagram?: string
  github?: string
  youtube?: string
  tiktok?: string
  website?: string
}
