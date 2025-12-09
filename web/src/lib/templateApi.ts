import { api } from './api'

export interface TemplateField {
  key: string
  label: string
  type: 'text' | 'email' | 'tel' | 'url' | 'textarea' | 'image' | 'color'
  required: boolean
  placeholder?: string
  options?: string[]
  validation?: {
    min?: number
    max?: number
    pattern?: string
  }
}

export interface Template {
  id: string
  name: string
  description: string
  category: string
  fields: TemplateField[]
  styles: Record<string, any>
  features: string[]
  preview_data: Record<string, any>
}

export const templateApi = {
  // Get all available templates
  getTemplates: async (): Promise<Template[]> => {
    const response = await api.get('/templates')
    return response.data
  },

  // Get a specific template by ID
  getTemplate: async (templateId: string): Promise<Template> => {
    const response = await api.get(`/templates/${templateId}`)
    return response.data
  },

  // Get template preview data
  getTemplatePreview: async (templateId: string): Promise<Record<string, any>> => {
    const response = await api.get(`/templates/${templateId}/preview`)
    return response.data
  },
}
