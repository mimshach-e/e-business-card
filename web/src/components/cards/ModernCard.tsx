import React from 'react'
import { Mail, Phone, Globe, Linkedin, Twitter, Facebook } from 'lucide-react'
import { defaultCardBackground } from '@/assets/defaultCardBackground'

interface ModernCardProps {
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

const ModernCard: React.FC<ModernCardProps> = ({ card, isBack = false }) => {
  const backgroundImage = card.backgroundImage || defaultCardBackground
  
  if (isBack) {
    return (
      <div className="w-[400px] h-[240px] bg-gradient-to-br from-gray-900 to-black rounded-xl shadow-xl p-8 flex flex-col items-center justify-center relative overflow-hidden">
        {/* Geometric pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 left-4 w-24 h-24 border-2 border-cyan-400 rotate-45"></div>
          <div className="absolute bottom-4 right-4 w-16 h-16 border-2 border-purple-400"></div>
          <div className="absolute top-1/2 right-1/3 w-12 h-12 border-2 border-pink-400"></div>
        </div>
        
        <div className="text-center z-10">
          <h3 className="text-2xl font-bold text-white mb-2">{card.name || 'Your Name'}</h3>
          <p className="text-gray-300 mb-4">{card.title || 'Your Title'}</p>
          
          <div className="space-y-2 text-sm text-gray-400">
            {card.email && (
              <div className="flex items-center justify-center gap-2">
                <Mail className="w-4 h-4 text-cyan-400" />
                <span>{card.email}</span>
              </div>
            )}
            {card.phone && (
              <div className="flex items-center justify-center gap-2">
                <Phone className="w-4 h-4 text-purple-400" />
                <span>{card.phone}</span>
              </div>
            )}
            {card.website && (
              <div className="flex items-center justify-center gap-2">
                <Globe className="w-4 h-4 text-pink-400" />
                <span>{card.website}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-[400px] h-[240px] rounded-xl shadow-xl overflow-hidden relative">
      {/* Background Image with Gradient Overlay */}
      <div 
        className="absolute inset-0"
        style={{
          backgroundImage: `url(${backgroundImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/90 via-blue-900/80 to-cyan-900/70"></div>
      </div>

      {/* Geometric accent elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-400/20 rounded-full blur-2xl"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-purple-400/20 rounded-full blur-xl"></div>
        <div className="absolute top-1/2 left-1/2 w-16 h-16 bg-pink-400/10 rounded-full blur-lg"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col justify-between p-6 text-white">
        {/* Header with glassmorphism */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
          <div className="flex items-center gap-4">
            {card.logo ? (
              <div className="w-14 h-14 rounded-xl overflow-hidden bg-white/20 backdrop-blur-sm border border-white/30">
                <img 
                  src={card.logo} 
                  alt="Company Logo" 
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-cyan-400 to-purple-400 flex items-center justify-center text-2xl font-bold">
                {card.name?.charAt(0) || 'Y'}
              </div>
            )}
            
            <div className="flex-1">
              <h2 className="text-xl font-bold">{card.name || 'Your Name'}</h2>
              <p className="text-cyan-200 text-sm">{card.title || 'Your Title'}</p>
              {card.company && (
                <p className="text-purple-200 text-xs">{card.company}</p>
              )}
            </div>
          </div>
        </div>

        {/* Contact Info with icons */}
        <div className="bg-black/30 backdrop-blur-sm rounded-xl p-3 border border-white/10">
          <div className="grid grid-cols-2 gap-2 text-sm">
            {card.email && (
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-cyan-400" />
                <span className="truncate">{card.email}</span>
              </div>
            )}
            {card.phone && (
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-purple-400" />
                <span>{card.phone}</span>
              </div>
            )}
            {card.website && (
              <div className="flex items-center gap-2 col-span-2">
                <Globe className="w-4 h-4 text-pink-400" />
                <span className="truncate">{card.website}</span>
              </div>
            )}
          </div>
        </div>

        {/* Social Links */}
        <div className="flex justify-center gap-3">
          {card.linkedin && (
            <a href={card.linkedin} className="w-10 h-10 rounded-full bg-cyan-400/20 backdrop-blur-sm border border-cyan-400/30 flex items-center justify-center hover:bg-cyan-400/30 transition-all hover:scale-110">
              <Linkedin className="w-5 h-5 text-cyan-300" />
            </a>
          )}
          {card.twitter && (
            <a href={card.twitter} className="w-10 h-10 rounded-full bg-purple-400/20 backdrop-blur-sm border border-purple-400/30 flex items-center justify-center hover:bg-purple-400/30 transition-all hover:scale-110">
              <Twitter className="w-5 h-5 text-purple-300" />
            </a>
          )}
          {card.facebook && (
            <a href={card.facebook} className="w-10 h-10 rounded-full bg-pink-400/20 backdrop-blur-sm border border-pink-400/30 flex items-center justify-center hover:bg-pink-400/30 transition-all hover:scale-110">
              <Facebook className="w-5 h-5 text-pink-300" />
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

export default ModernCard
