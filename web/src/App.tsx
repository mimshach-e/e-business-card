import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { useAuthStore } from '@/stores/authStore'

// Layouts
import AuthLayout from '@/layouts/AuthLayout'
import DashboardLayout from '@/layouts/DashboardLayout'

// Pages
import Login from '@/pages/auth/Login'
import Register from '@/pages/auth/Register'
import Dashboard from '@/pages/dashboard/Dashboard'
import Profiles from '@/pages/dashboard/Profiles'
import ProfileEdit from '@/pages/dashboard/ProfileEdit'
import Cards from '@/pages/dashboard/Cards'
import CardBuilder from '@/pages/dashboard/CardBuilder'
import PublicCard from '@/pages/public/PublicCard'

// Protected Route Component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  
  return <>{children}</>
}

function App() {
  return (
    <>
      <Routes>
        {/* Public Card View */}
        <Route path="/card/:slug" element={<PublicCard />} />
        
        {/* Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
        
        {/* Protected Dashboard Routes */}
        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profiles" element={<Profiles />} />
          <Route path="/profiles/new" element={<ProfileEdit />} />
          <Route path="/profiles/:id" element={<ProfileEdit />} />
          <Route path="/cards" element={<Cards />} />
          <Route path="/cards/new" element={<CardBuilder />} />
          <Route path="/cards/:id" element={<CardBuilder />} />
        </Route>
        
        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      
      <Toaster />
    </>
  )
}

export default App
