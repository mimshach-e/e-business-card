import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { cardApi } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { 
  Mail, 
  Phone, 
  Globe, 
  MapPin, 
  Linkedin, 
  Twitter, 
  Github,
  Download,
  Share2,
  Loader2
} from 'lucide-react'

export default function PublicCard() {
  const { slug } = useParams()

  const { data: card, isLoading, error } = useQuery({
    queryKey: ['public-card', slug],
    queryFn: () => cardApi.getPublic(slug!).then(res => res.data),
    enabled: !!slug
  })

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    )
  }

  if (error || !card) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Card Not Found</h1>
          <p className="text-gray-500">This business card doesn't exist or has been removed.</p>
        </div>
      </div>
    )
  }

  const colors = card.design_data?.colors || {}
  const template = card.template_id || 'classic'

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: `${card.name}'s Business Card`,
        url: window.location.href,
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
      alert('Link copied to clipboard!')
    }
  }

  const handleDownloadVCard = () => {
    window.open(`/api/v1/export/vcard/${slug}`, '_blank')
  }

  const socialIcons: Record<string, any> = {
    linkedin: Linkedin,
    twitter: Twitter,
    github: Github,
    website: Globe,
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-md mx-auto">
        {/* Card */}
        <div 
          className="rounded-2xl shadow-xl overflow-hidden"
          style={{ 
            background: template === 'modern' 
              ? `linear-gradient(135deg, ${colors.primary || '#3B82F6'}, ${colors.secondary || '#1E40AF'})` 
              : 'white' 
          }}
        >
          {/* Header */}
          <div className={`p-8 text-center ${template === 'modern' ? 'text-white' : ''}`}>
            {card.avatar_url ? (
              <img 
                src={card.avatar_url} 
                alt={card.name}
                className="w-28 h-28 mx-auto rounded-full object-cover mb-4"
                style={{ borderColor: template === 'modern' ? 'rgba(255,255,255,0.3)' : colors.primary, borderWidth: '4px' }}
              />
            ) : (
              <div 
                className="w-28 h-28 mx-auto rounded-full bg-gray-200 flex items-center justify-center mb-4 text-3xl font-bold"
                style={{ borderColor: template === 'modern' ? 'rgba(255,255,255,0.3)' : colors.primary, borderWidth: '4px', color: colors.primary }}
              >
                {card.name?.charAt(0)}
              </div>
            )}
            <h1 className="text-2xl font-bold mb-1">{card.name}</h1>
            {card.title && <p className={`text-lg ${template === 'modern' ? 'opacity-90' : 'text-gray-600'}`}>{card.title}</p>}
            {card.company && <p className={`${template === 'modern' ? 'opacity-75' : 'text-gray-500'}`}>{card.company}</p>}
          </div>

          {/* Contact Info */}
          <div className={`${template === 'modern' ? 'bg-white rounded-t-3xl -mt-4' : 'border-t'} p-6`}>
            {card.bio && (
              <p className="text-gray-600 text-center mb-6">{card.bio}</p>
            )}

            <div className="space-y-3">
              {card.email && (
                <a href={`mailto:${card.email}`} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: `${colors.primary}20` }}>
                    <Mail className="h-5 w-5" style={{ color: colors.primary }} />
                  </div>
                  <span className="text-gray-700">{card.email}</span>
                </a>
              )}
              {card.phone && (
                <a href={`tel:${card.phone}`} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: `${colors.primary}20` }}>
                    <Phone className="h-5 w-5" style={{ color: colors.primary }} />
                  </div>
                  <span className="text-gray-700">{card.phone}</span>
                </a>
              )}
              {card.website && (
                <a href={card.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: `${colors.primary}20` }}>
                    <Globe className="h-5 w-5" style={{ color: colors.primary }} />
                  </div>
                  <span className="text-gray-700">{card.website}</span>
                </a>
              )}
              {card.address && (
                <div className="flex items-center gap-3 p-3 rounded-lg">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: `${colors.primary}20` }}>
                    <MapPin className="h-5 w-5" style={{ color: colors.primary }} />
                  </div>
                  <span className="text-gray-700">{card.address}</span>
                </div>
              )}
            </div>

            {/* Social Links */}
            {card.social_links && Object.values(card.social_links).some(v => v) && (
              <div className="flex justify-center gap-3 mt-6 pt-6 border-t">
                {Object.entries(card.social_links).map(([platform, url]) => {
                  if (!url) return null
                  const Icon = socialIcons[platform] || Globe
                  return (
                    <a
                      key={platform}
                      href={url as string}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-12 h-12 rounded-full flex items-center justify-center text-white transition-transform hover:scale-110"
                      style={{ backgroundColor: colors.primary }}
                    >
                      <Icon className="h-5 w-5" />
                    </a>
                  )
                })}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 mt-6">
              <Button onClick={handleDownloadVCard} className="flex-1 gap-2" style={{ backgroundColor: colors.primary }}>
                <Download className="h-4 w-4" />
                Save Contact
              </Button>
              <Button onClick={handleShare} variant="outline" className="flex-1 gap-2">
                <Share2 className="h-4 w-4" />
                Share
              </Button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-gray-400 text-sm mt-6">
          Powered by E-Business Card
        </p>
      </div>
    </div>
  )
}
