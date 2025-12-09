import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { profileApi } from '@/lib/api'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { 
  Plus, 
  User, 
  Mail, 
  Phone, 
  Building, 
  Trash2,
  Edit,
  Loader2
} from 'lucide-react'

export default function Profiles() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const { data: profiles, isLoading } = useQuery({
    queryKey: ['profiles'],
    queryFn: () => profileApi.list().then(res => res.data)
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => profileApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profiles'] })
      toast({
        title: "Profile deleted",
        description: "The profile has been successfully deleted.",
      })
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete profile. Please try again.",
        variant: "destructive",
      })
    }
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Profiles</h1>
          <p className="text-gray-500 mt-1">Manage your professional profiles</p>
        </div>
        <Link to="/profiles/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            New Profile
          </Button>
        </Link>
      </div>

      {/* Profiles Grid */}
      {profiles && profiles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {profiles.map((profile: any) => (
            <Card key={profile.id} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="p-6">
                  <div className="flex items-start gap-4">
                    {profile.avatar_url ? (
                      <img 
                        src={profile.avatar_url} 
                        alt={profile.name}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="h-8 w-8 text-blue-600" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-lg text-gray-900 truncate">
                        {profile.name}
                      </h3>
                      {profile.title && (
                        <p className="text-sm text-gray-600 truncate">{profile.title}</p>
                      )}
                      {profile.company && (
                        <div className="flex items-center gap-1 mt-1 text-sm text-gray-500">
                          <Building className="h-3 w-3" />
                          <span className="truncate">{profile.company}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 space-y-2">
                    {profile.email && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Mail className="h-4 w-4 text-gray-400" />
                        <span className="truncate">{profile.email}</span>
                      </div>
                    )}
                    {profile.phone && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Phone className="h-4 w-4 text-gray-400" />
                        <span>{profile.phone}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex border-t">
                  <Link to={`/profiles/${profile.id}`} className="flex-1">
                    <Button variant="ghost" className="w-full rounded-none gap-2">
                      <Edit className="h-4 w-4" />
                      Edit
                    </Button>
                  </Link>
                  <Button 
                    variant="ghost" 
                    className="flex-1 rounded-none text-red-600 hover:text-red-700 hover:bg-red-50 gap-2"
                    onClick={() => {
                      if (confirm('Are you sure you want to delete this profile?')) {
                        deleteMutation.mutate(profile.id)
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <User className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">No profiles yet</h3>
            <p className="text-gray-500 text-center mb-4">
              Create your first profile to get started with your digital business cards.
            </p>
            <Link to="/profiles/new">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Create Profile
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
