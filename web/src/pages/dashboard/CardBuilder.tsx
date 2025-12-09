import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { cardApi, profileApi, CardData } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { ArrowLeft, Loader2, Save, Palette, Layout, Share2 } from 'lucide-react'
import CardEditor from '@/components/cards/CardEditor'

const TEMPLATES = [
  { id: 'classic', name: 'Classic', description: 'Clean and professional' },
  { id: 'modern', name: 'Modern', description: 'Bold gradient design' },
  { id: 'minimal', name: 'Minimal', description: 'Simple and elegant' },
]

export default function CardBuilder() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const isEditing = !!id

  const [cardName, setCardName] = useState('My Business Card')
  const [selectedProfile, setSelectedProfile] = useState('')
  const [selectedTemplate, setSelectedTemplate] = useState('classic')
  const [colors, setColors] = useState({
    primary: '#3B82F6',
    secondary: '#1E40AF',
    background: '#FFFFFF',
    text: '#1F2937',
  })
  const [socialLinks, setSocialLinks] = useState({
    linkedin: '',
    twitter: '',
    github: '',
    website: '',
  })

  const { data: profiles } = useQuery({
    queryKey: ['profiles'],
    queryFn: () => profileApi.list().then(res => res.data)
  })

  const { data: card, isLoading } = useQuery({
    queryKey: ['card', id],
    queryFn: () => cardApi.get(id!).then(res => res.data),
    enabled: isEditing
  })

  useEffect(() => {
    if (card) {
      setCardName(card.card_name)
      setSelectedProfile(card.profile_id)
      setSelectedTemplate(card.template_id)
      if (card.design_data?.colors) setColors(card.design_data.colors)
      if (card.social_links) setSocialLinks(card.social_links)
    }
  }, [card])

  useEffect(() => {
    if (profiles?.length > 0 && !selectedProfile && !isEditing) {
      setSelectedProfile(profiles[0].id)
    }
  }, [profiles, selectedProfile, isEditing])

  const createMutation = useMutation({
    mutationFn: (data: CardData) => cardApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cards'] })
      toast({ title: "Card created!", description: "Your business card is ready to share." })
      navigate('/cards')
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create card.", variant: "destructive" })
    }
  })

  const updateMutation = useMutation({
    mutationFn: (data: Partial<CardData>) => cardApi.update(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cards'] })
      toast({ title: "Card updated!", description: "Your changes have been saved." })
      navigate('/cards')
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update card.", variant: "destructive" })
    }
  })

  const handleSave = (cardData: any) => {
    const data: CardData = {
      profile_id: selectedProfile,
      card_name: cardName,
      template_id: cardData.template_id,
      design_data: cardData,
      social_links: {
        linkedin: cardData.linkedin,
        twitter: cardData.twitter,
        facebook: cardData.facebook,
        website: cardData.website,
      },
    }

    if (isEditing) {
      updateMutation.mutate(data)
    } else {
      createMutation.mutate(data)
    }
  }

  const isSubmitting = createMutation.isPending || updateMutation.isPending

  if (isEditing && isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    )
  }

  if (!profiles?.length) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardContent className="py-12 text-center">
            <h3 className="text-lg font-medium mb-2">Create a Profile First</h3>
            <p className="text-gray-500 mb-4">You need at least one profile to create a business card.</p>
            <Button onClick={() => navigate('/profiles/new')}>Create Profile</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const selectedProfileData = profiles?.find((p: any) => p.id === selectedProfile)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/cards')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {isEditing ? 'Edit Card' : 'Create Card'}
          </h1>
          <p className="text-gray-500 mt-1">Design your digital business card</p>
        </div>
      </div>

      {/* Card Name Input */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-2">
            <Label>Card Name</Label>
            <Input 
              value={cardName} 
              onChange={(e) => setCardName(e.target.value)} 
              placeholder="My Business Card" 
            />
          </div>
        </CardContent>
      </Card>

      {/* Profile Selection */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-2">
            <Label>Profile</Label>
            <select
              value={selectedProfile}
              onChange={(e) => setSelectedProfile(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              {profiles?.map((profile: any) => (
                <option key={profile.id} value={profile.id}>{profile.name}</option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Advanced Card Editor with Background Image Support */}
      {selectedProfileData && (
        <CardEditor
          profile={selectedProfileData}
          onSaveCard={handleSave}
          existingCard={card}
        />
      )}
    </div>
  )
}
