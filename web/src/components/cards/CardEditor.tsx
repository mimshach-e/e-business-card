import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Upload, X, Palette, Type, Image as ImageIcon } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import CardSelector from './CardSelector'
import { templateApi, Template, TemplateField } from '@/lib/templateApi'

interface CardEditorProps {
  profile: any
  onSaveCard: (cardData: any) => void
  existingCard?: any
}

const CardEditor: React.FC<CardEditorProps> = ({ 
  profile, 
  onSaveCard, 
  existingCard = null 
}) => {
  const [selectedTemplate, setSelectedTemplate] = useState(existingCard?.template_id || 'professional')
  const [cardData, setCardData] = useState({
    name: profile?.name || '',
    title: profile?.title || '',
    company: profile?.company || '',
    phone: profile?.phone || '',
    email: profile?.email || '',
    website: profile?.website || '',
    address: '',
    linkedin: '',
    twitter: '',
    facebook: '',
    logo: null,
    qrCode: null,
    backgroundImage: null,
    ...existingCard?.design_data
  })
  const [templateFields, setTemplateFields] = useState<TemplateField[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    if (selectedTemplate) {
      loadTemplateFields()
    }
  }, [selectedTemplate])

  const loadTemplateFields = async () => {
    try {
      setLoading(true)
      const template = await templateApi.getTemplate(selectedTemplate)
      setTemplateFields(template.fields || [])
    } catch (error) {
      console.error('Failed to load template fields:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFieldChange = (field: string, value: any) => {
    setCardData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleImageUpload = (field: string, file: File) => {
    const reader = new FileReader()
    reader.onloadend = () => {
      handleFieldChange(field, reader.result)
    }
    reader.readAsDataURL(file)
  }

  const handleRemoveImage = (field: string) => {
    handleFieldChange(field, null)
  }

  const handleSave = () => {
    setSaving(true)
    try {
      const cardToSave = {
        ...existingCard,
        template_id: selectedTemplate,
        design_data: cardData,
        profile_id: profile?.id
      }
      onSaveCard(cardToSave)
      toast({ 
        title: "Success!", 
        description: "Card saved successfully." 
      })
    } catch (error) {
      toast({ 
        title: "Error", 
        description: "Failed to save card.", 
        variant: "destructive" 
      })
    } finally {
      setSaving(false)
    }
  }

  const renderField = (field: TemplateField) => {
    const value = cardData[field.key] || ''

    switch (field.type) {
      case 'text':
      case 'email':
      case 'tel':
      case 'url':
        return (
          <Input
            type={field.type}
            value={value}
            onChange={(e) => handleFieldChange(field.key, e.target.value)}
            placeholder={field.placeholder}
            required={field.required}
          />
        )

      case 'textarea':
        return (
          <textarea
            value={value}
            onChange={(e) => handleFieldChange(field.key, e.target.value)}
            placeholder={field.placeholder}
            required={field.required}
            className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          />
        )

      case 'image':
        return (
          <div className="space-y-2">
            {value ? (
              <div className="relative">
                <img 
                  src={value} 
                  alt={field.label}
                  className="w-full h-32 object-cover rounded-md border"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => handleRemoveImage(field.key)}
                  className="absolute top-2 right-2"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-gray-300 rounded-md p-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) handleImageUpload(field.key, file)
                  }}
                  className="hidden"
                  id={`${field.key}-upload`}
                />
                <label 
                  htmlFor={`${field.key}-upload`}
                  className="flex flex-col items-center cursor-pointer"
                >
                  <Upload className="w-8 h-8 text-gray-400 mb-2" />
                  <span className="text-sm text-gray-600">Click to upload image</span>
                </label>
              </div>
            )}
          </div>
        )

      case 'color':
        return (
          <div className="flex gap-2">
            <input
              type="color"
              value={value || '#000000'}
              onChange={(e) => handleFieldChange(field.key, e.target.value)}
              className="w-10 h-10 rounded cursor-pointer"
            />
            <Input
              type="text"
              value={value || ''}
              onChange={(e) => handleFieldChange(field.key, e.target.value)}
              placeholder="#000000"
              className="flex-1"
            />
          </div>
        )

      default:
        return (
          <Input
            value={value}
            onChange={(e) => handleFieldChange(field.key, e.target.value)}
            placeholder={field.placeholder}
            required={field.required}
          />
        )
    }
  }

  return (
    <div className="space-y-6">
      {/* Template Selection and Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="w-5 h-5" />
            Choose Template
          </CardTitle>
        </CardHeader>
        <CardContent>
          <CardSelector
            selectedTemplate={selectedTemplate}
            onTemplateSelect={setSelectedTemplate}
            cardData={cardData}
          />
        </CardContent>
      </Card>

      {/* Card Data Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Type className="w-5 h-5" />
              Basic Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input
                  value={cardData.name}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  placeholder="Your Name"
                />
              </div>
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  value={cardData.title}
                  onChange={(e) => handleFieldChange('title', e.target.value)}
                  placeholder="Your Title"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Company</Label>
              <Input
                value={cardData.company}
                onChange={(e) => handleFieldChange('company', e.target.value)}
                placeholder="Company Name"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={cardData.email}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  placeholder="email@example.com"
                />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input
                  type="tel"
                  value={cardData.phone}
                  onChange={(e) => handleFieldChange('phone', e.target.value)}
                  placeholder="+1 (555) 123-4567"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Website</Label>
              <Input
                type="url"
                value={cardData.website}
                onChange={(e) => handleFieldChange('website', e.target.value)}
                placeholder="https://example.com"
              />
            </div>

            <div className="space-y-2">
              <Label>Address</Label>
              <Input
                value={cardData.address}
                onChange={(e) => handleFieldChange('address', e.target.value)}
                placeholder="123 Main St, City, State"
              />
            </div>
          </CardContent>
        </Card>

        {/* Social Links & Images */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ImageIcon className="w-5 h-5" />
              Social Links & Images
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>LinkedIn</Label>
              <Input
                type="url"
                value={cardData.linkedin}
                onChange={(e) => handleFieldChange('linkedin', e.target.value)}
                placeholder="https://linkedin.com/in/username"
              />
            </div>

            <div className="space-y-2">
              <Label>Twitter</Label>
              <Input
                type="url"
                value={cardData.twitter}
                onChange={(e) => handleFieldChange('twitter', e.target.value)}
                placeholder="https://twitter.com/username"
              />
            </div>

            <div className="space-y-2">
              <Label>Facebook</Label>
              <Input
                type="url"
                value={cardData.facebook}
                onChange={(e) => handleFieldChange('facebook', e.target.value)}
                placeholder="https://facebook.com/username"
              />
            </div>

            {/* Logo Upload */}
            <div className="space-y-2">
              <Label>Company Logo</Label>
              {cardData.logo ? (
                <div className="relative">
                  <img 
                    src={cardData.logo} 
                    alt="Company Logo"
                    className="w-full h-32 object-cover rounded-md border"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => handleRemoveImage('logo')}
                    className="absolute top-2 right-2"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-300 rounded-md p-4">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) handleImageUpload('logo', file)
                    }}
                    className="hidden"
                    id="logo-upload"
                  />
                  <label 
                    htmlFor="logo-upload"
                    className="flex flex-col items-center cursor-pointer"
                  >
                    <Upload className="w-8 h-8 text-gray-400 mb-2" />
                    <span className="text-sm text-gray-600">Upload company logo</span>
                  </label>
                </div>
              )}
            </div>

            {/* Background Image Upload */}
            <div className="space-y-2">
              <Label>Background Image</Label>
              {cardData.backgroundImage ? (
                <div className="relative">
                  <img 
                    src={cardData.backgroundImage} 
                    alt="Background"
                    className="w-full h-32 object-cover rounded-md border"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => handleRemoveImage('backgroundImage')}
                    className="absolute top-2 right-2"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-300 rounded-md p-4">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) handleImageUpload('backgroundImage', file)
                    }}
                    className="hidden"
                    id="background-upload"
                  />
                  <label 
                    htmlFor="background-upload"
                    className="flex flex-col items-center cursor-pointer"
                  >
                    <Upload className="w-8 h-8 text-gray-400 mb-2" />
                    <span className="text-sm text-gray-600">Upload background image</span>
                  </label>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Dynamic Template Fields */}
      {templateFields.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Template Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {templateFields.map((field) => (
              <div key={field.key} className="space-y-2">
                <Label>
                  {field.label}
                  {field.required && <span className="text-red-500 ml-1">*</span>}
                </Label>
                {renderField(field)}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Save Button */}
      <div className="flex justify-end">
        <Button 
          onClick={handleSave} 
          disabled={saving}
          className="gap-2"
        >
          {saving && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
          Save Card
        </Button>
      </div>
    </div>
  )
}

export default CardEditor
