import React from 'react'
import { Mail, Phone, Globe, Linkedin, Twitter, Facebook, MapPin } from 'lucide-react'
import { defaultCardBackground } from '@/assets/defaultCardBackground'

interface ProfessionalCardProps {
  card: {
    name?: string
    title?: string
    company?: string
    phone?: string
    email?: string
    website?: string
    address?: string
    linkedin?: string
    twitter?: string
    facebook?: string
    logo?: string
    backgroundImage?: string
  }
  isBack?: boolean
}

const ProfessionalCard: React.FC<ProfessionalCardProps> = ({ card, isBack = false }) => {
  // Use provided background image or default geometric pattern
  const backgroundImage = card.backgroundImage || defaultCardBackground
  
  if (isBack) {
    return (
      <div className="w-[400px] h-[240px] bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg shadow-lg p-8 flex flex-col items-center justify-center relative overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 left-4 w-20 h-20 border-4 border-blue-300 rounded-full"></div>
          <div className="absolute bottom-4 right-4 w-16 h-16 border-2 border-blue-400"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-24 h-24 border-3 border-blue-500 rotate-45"></div>
        </div>
        
        <div className="text-center z-10">
          <h3 className="text-xl font-bold text-blue-900 mb-2">{card.name || 'Your Name'}</h3>
          <p className="text-blue-700 mb-4">{card.title || 'Your Title'}</p>
          
          <div className="space-y-2 text-sm text-blue-600">
            {card.email && (
              <div className="flex items-center justify-center gap-2">
                <Mail className="w-4 h-4" />
                <span>{card.email}</span>
              </div>
            )}
            {card.phone && (
              <div className="flex items-center justify-center gap-2">
                <Phone className="w-4 h-4" />
                <span>{card.phone}</span>
              </div>
            )}
            {card.website && (
              <div className="flex items-center justify-center gap-2">
                <Globe className="w-4 h-4" />
                <span>{card.website}</span>
              </div>
            )}
            {card.address && (
              <div className="flex items-center justify-center gap-2">
                <MapPin className="w-4 h-4" />
                <span>{card.address}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-[400px] h-[240px] rounded-lg shadow-lg overflow-hidden relative">
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0"
        style={{
          backgroundImage: `url(${backgroundImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        <div className="absolute inset-0 bg-black bg-opacity-40 rounded-lg"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col justify-between p-6 text-white">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-1">{card.name || 'Your Name'}</h2>
            <p className="text-blue-100 text-sm">{card.title || 'Your Title'}</p>
            {card.company && (
              <p className="text-blue-200 text-xs mt-1">{card.company}</p>
            )}
          </div>
          
          {card.logo && (
            <div className="w-16 h-16 rounded-lg overflow-hidden bg-white/10 backdrop-blur-sm border border-white/20">
              <img 
                src={card.logo} 
                alt="Company Logo" 
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>

        {/* Contact Info */}
        <div className="space-y-2">
          {card.email && (
            <div className="flex items-center gap-2 text-sm">
              <Mail className="w-4 h-4 text-blue-200" />
              <span>{card.email}</span>
            </div>
          )}
          {card.phone && (
            <div className="flex items-center gap-2 text-sm">
              <Phone className="w-4 h-4 text-blue-200" />
              <span>{card.phone}</span>
            </div>
          )}
          {card.website && (
            <div className="flex items-center gap-2 text-sm">
              <Globe className="w-4 h-4 text-blue-200" />
              <span>{card.website}</span>
            </div>
          )}
        </div>

        {/* Social Links */}
        <div className="flex gap-3">
          {card.linkedin && (
            <a href={card.linkedin} className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors">
              <Linkedin className="w-4 h-4" />
            </a>
          )}
          {card.twitter && (
            <a href={card.twitter} className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors">
              <Twitter className="w-4 h-4" />
            </a>
          )}
          {card.facebook && (
            <a href={card.facebook} className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors">
              <Facebook className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProfessionalCard
