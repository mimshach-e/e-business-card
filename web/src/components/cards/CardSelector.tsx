import React, { useState, useEffect } from 'react'
import { Loader2 } from 'lucide-react'
import { templateApi, Template } from '@/lib/templateApi'
import ProfessionalCard from './ProfessionalCard'
import ModernCard from './ModernCard'
import MinimalCard from './MinimalCard'

interface CardSelectorProps {
  selectedTemplate: string
  onTemplateSelect: (templateId: string) => void
  cardData: Record<string, any>
}

const CardSelector: React.FC<CardSelectorProps> = ({ 
  selectedTemplate, 
  onTemplateSelect, 
  cardData 
}) => {
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(true)
  const [isBackView, setIsBackView] = useState(false)

  useEffect(() => {
    loadTemplates()
  }, [])

  const loadTemplates = async () => {
    try {
      setLoading(true)
      const fetchedTemplates = await templateApi.getTemplates()
      setTemplates(fetchedTemplates)
    } catch (error) {
      console.error('Failed to load templates:', error)
      // Fallback templates if API fails
      setTemplates([
        {
          id: 'professional',
          name: 'Professional',
          description: 'Classic business design',
          category: 'business',
          fields: [],
          styles: {},
          features: ['background-image'],
          preview_data: {}
        },
        {
          id: 'modern',
          name: 'Modern',
          description: 'Contemporary gradient style',
          category: 'creative',
          fields: [],
          styles: {},
          features: ['background-image'],
          preview_data: {}
        },
        {
          id: 'minimal',
          name: 'Minimal',
          description: 'Clean and simple layout',
          category: 'minimal',
          fields: [],
          styles: {},
          features: ['background-image'],
          preview_data: {}
        }
      ])
    } finally {
      setLoading(false)
    }
  }

  const getCardComponent = (templateId: string) => {
    switch (templateId) {
      case 'professional':
        return ProfessionalCard
      case 'modern':
        return ModernCard
      case 'minimal':
        return MinimalCard
      default:
        return ProfessionalCard
    }
  }

  const CardComponent = getCardComponent(selectedTemplate)

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500 mx-auto mb-2" />
          <p className="text-gray-500">Loading templates...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Template Selection */}
      <div className="flex justify-center gap-4 mb-8">
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
            <p className="text-gray-500 mt-2">Loading templates...</p>
          </div>
        ) : (
          templates.map((template) => (
            <button
              key={template.id}
              onClick={() => onTemplateSelect(template.id)}
              className={`px-4 py-2 rounded-lg border-2 transition-all ${
                selectedTemplate === template.id
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-300 hover:border-gray-400 text-gray-700'
              }`}
            >
              <div className="font-semibold">{template.name}</div>
              <div className="text-xs text-gray-500">{template.description}</div>
            </button>
          ))
        )}
      </div>

      {/* Card Preview */}
      <div className="flex justify-center mb-6">
        <div className="relative">
          {CardComponent && (
            <CardComponent card={cardData} isBack={isBackView} />
          )}
          
          {/* Flip button */}
          <button
            onClick={() => setIsBackView(!isBackView)}
            className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 bg-white border border-gray-300 rounded-full px-3 py-1 text-xs shadow-md hover:shadow-lg transition-shadow"
          >
            {isBackView ? 'Show Front' : 'Show Back'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default CardSelector
