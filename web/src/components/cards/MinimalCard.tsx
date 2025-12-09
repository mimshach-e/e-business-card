import React from 'react'
import { Mail, Phone, Globe } from 'lucide-react'
import { defaultCardBackground } from '@/assets/defaultCardBackground'

interface MinimalCardProps {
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

const MinimalCard: React.FC<MinimalCardProps> = ({ card, isBack = false }) => {
  const backgroundImage = card.backgroundImage || defaultCardBackground
  
  if (isBack) {
    return (
      <div className="w-[400px] h-[240px] bg-white rounded-lg shadow-lg p-8 flex flex-col items-center justify-center relative">
        {/* Minimal accent line */}
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-20 h-1 bg-gray-800"></div>
        
        <div className="text-center">
          <h3 className="text-xl font-light text-gray-900 mb-2 tracking-wide">{card.name || 'Your Name'}</h3>
          <p className="text-gray-600 mb-6 text-sm">{card.title || 'Your Title'}</p>
          
          <div className="space-y-3 text-sm text-gray-700">
            {card.email && (
              <div className="flex items-center justify-center gap-3">
                <Mail className="w-4 h-4 text-gray-400" />
                <span>{card.email}</span>
              </div>
            )}
            {card.phone && (
              <div className="flex items-center justify-center gap-3">
                <Phone className="w-4 h-4 text-gray-400" />
                <span>{card.phone}</span>
              </div>
            )}
            {card.website && (
              <div className="flex items-center justify-center gap-3">
                <Globe className="w-4 h-4 text-gray-400" />
                <span>{card.website}</span>
              </div>
            )}
          </div>
        </div>
        
        {/* Bottom accent */}
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 w-16 h-0.5 bg-gray-300"></div>
      </div>
    )
  }

  return (
    <div className="w-[400px] h-[240px] bg-white rounded-lg shadow-lg overflow-hidden relative">
      {/* Subtle background image */}
      <div 
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `url(${backgroundImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      />
      
      {/* Content */}
      <div className="relative z-10 h-full flex flex-col justify-center p-8">
        {/* Top accent line */}
        <div className="w-12 h-0.5 bg-gray-800 mb-6"></div>
        
        {/* Main content */}
        <div className="text-center mb-8">
          {card.logo ? (
            <div className="w-16 h-16 mx-auto mb-4 rounded-lg overflow-hidden bg-gray-50">
              <img 
                src={card.logo} 
                alt="Company Logo" 
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="w-16 h-16 mx-auto mb-4 rounded-lg bg-gray-100 flex items-center justify-center text-2xl font-light text-gray-400">
              {card.name?.charAt(0) || 'Y'}
            </div>
          )}
          
          <h2 className="text-2xl font-light text-gray-900 mb-2 tracking-wide">
            {card.name || 'Your Name'}
          </h2>
          <p className="text-gray-600 text-sm mb-1">{card.title || 'Your Title'}</p>
          {card.company && (
            <p className="text-gray-500 text-xs">{card.company}</p>
          )}
        </div>

        {/* Contact info - minimal layout */}
        <div className="space-y-2 text-sm text-gray-700">
          {card.email && (
            <div className="flex items-center justify-center gap-3">
              <Mail className="w-4 h-4 text-gray-400" />
              <span>{card.email}</span>
            </div>
          )}
          {card.phone && (
            <div className="flex items-center justify-center gap-3">
              <Phone className="w-4 h-4 text-gray-400" />
              <span>{card.phone}</span>
            </div>
          )}
          {card.website && (
            <div className="flex items-center justify-center gap-3">
              <Globe className="w-4 h-4 text-gray-400" />
              <span>{card.website}</span>
            </div>
          )}
        </div>

        {/* Bottom accent line */}
        <div className="mt-auto pt-6">
          <div className="w-16 h-0.5 bg-gray-300 mx-auto"></div>
        </div>

        {/* Social links - minimal dots */}
        <div className="absolute bottom-4 right-4 flex gap-2">
          {card.linkedin && (
            <a href={card.linkedin} className="w-2 h-2 rounded-full bg-gray-400 hover:bg-gray-600 transition-colors"></a>
          )}
          {card.twitter && (
            <a href={card.twitter} className="w-2 h-2 rounded-full bg-gray-400 hover:bg-gray-600 transition-colors"></a>
          )}
          {card.facebook && (
            <a href={card.facebook} className="w-2 h-2 rounded-full bg-gray-400 hover:bg-gray-600 transition-colors"></a>
          )}
        </div>
      </div>
    </div>
  )
}

export default MinimalCard
