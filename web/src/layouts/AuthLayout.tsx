import { Outlet, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { CreditCard } from 'lucide-react'

export default function AuthLayout() {
  const { isAuthenticated } = useAuthStore()

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <div className="min-h-screen flex">
      {/* Left side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 to-blue-800 p-12 flex-col justify-between">
        <div className="flex items-center gap-3">
          <CreditCard className="h-10 w-10 text-white" />
          <span className="text-2xl font-bold text-white">E-Business Card</span>
        </div>
        
        <div className="space-y-6">
          <h1 className="text-4xl font-bold text-white leading-tight">
            Create stunning digital business cards in minutes
          </h1>
          <p className="text-blue-100 text-lg">
            Share your professional identity with a beautiful, customizable e-card. 
            Generate QR codes, export to PDF, and make lasting impressions.
          </p>
        </div>
        
        <div className="text-blue-200 text-sm">
          Trusted by thousands of professionals worldwide
        </div>
      </div>

      {/* Right side - Auth forms */}
      <div className="flex-1 flex items-center justify-center p-8 bg-gray-50">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
