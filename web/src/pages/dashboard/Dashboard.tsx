import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { profileApi, cardApi } from '@/lib/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { 
  User, 
  CreditCard, 
  QrCode, 
  Eye, 
  Plus,
  ArrowRight,
  Loader2
} from 'lucide-react'

export default function Dashboard() {
  const { data: profiles, isLoading: profilesLoading } = useQuery({
    queryKey: ['profiles'],
    queryFn: () => profileApi.list().then(res => res.data)
  })

  const { data: cards, isLoading: cardsLoading } = useQuery({
    queryKey: ['cards'],
    queryFn: () => cardApi.list().then(res => res.data)
  })

  const totalViews = cards?.reduce((sum: number, card: any) => sum + (card.view_count || 0), 0) || 0
  const totalScans = cards?.reduce((sum: number, card: any) => sum + (card.qr_scan_count || 0), 0) || 0

  const stats = [
    { name: 'Total Profiles', value: profiles?.length || 0, icon: User, color: 'bg-blue-500' },
    { name: 'Active Cards', value: cards?.length || 0, icon: CreditCard, color: 'bg-green-500' },
    { name: 'Card Views', value: totalViews, icon: Eye, color: 'bg-purple-500' },
    { name: 'QR Scans', value: totalScans, icon: QrCode, color: 'bg-orange-500' },
  ]

  if (profilesLoading || cardsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back! Here's an overview of your e-cards.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.name}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">{stat.name}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Create Profile Card */}
        <Card>
          <CardHeader>
            <CardTitle>Create Your Profile</CardTitle>
            <CardDescription>
              Start by creating a professional profile with your contact information.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link to="/profiles/new">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                New Profile
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Create Card */}
        <Card>
          <CardHeader>
            <CardTitle>Design Your Card</CardTitle>
            <CardDescription>
              Create a stunning digital business card with custom designs and QR codes.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link to="/cards/new">
              <Button className="gap-2" variant={profiles?.length === 0 ? "secondary" : "default"} disabled={profiles?.length === 0}>
                <Plus className="h-4 w-4" />
                New Card
              </Button>
            </Link>
            {profiles?.length === 0 && (
              <p className="text-sm text-gray-500 mt-2">Create a profile first to design cards.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Cards */}
      {cards && cards.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Cards</CardTitle>
              <CardDescription>Your latest business cards</CardDescription>
            </div>
            <Link to="/cards">
              <Button variant="ghost" className="gap-2">
                View all
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {cards.slice(0, 3).map((card: any) => (
                <div key={card.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <CreditCard className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{card.card_name}</p>
                      <p className="text-sm text-gray-500">/{card.public_slug}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Views</p>
                      <p className="font-medium">{card.view_count}</p>
                    </div>
                    <Link to={`/cards/${card.id}`}>
                      <Button variant="outline" size="sm">Edit</Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
