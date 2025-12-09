import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { cardApi, exportApi } from '@/lib/api'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { 
  Plus, 
  CreditCard, 
  Eye, 
  QrCode, 
  Trash2,
  Edit,
  ExternalLink,
  Download,
  Copy,
  Loader2
} from 'lucide-react'

export default function Cards() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const { data: cards, isLoading } = useQuery({
    queryKey: ['cards'],
    queryFn: () => cardApi.list().then(res => res.data)
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => cardApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cards'] })
      toast({ title: "Card deleted", description: "The card has been successfully deleted." })
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete card.", variant: "destructive" })
    }
  })

  const copyLink = (slug: string) => {
    const url = `${window.location.origin}/card/${slug}`
    navigator.clipboard.writeText(url)
    toast({ title: "Link copied!", description: "Card link copied to clipboard." })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Business Cards</h1>
          <p className="text-gray-500 mt-1">Create and manage your digital business cards</p>
        </div>
        <Link to="/cards/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            New Card
          </Button>
        </Link>
      </div>

      {cards && cards.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {cards.map((card: any) => (
            <Card key={card.id} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl flex items-center justify-center">
                        <CreditCard className="h-7 w-7 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg text-gray-900">{card.card_name}</h3>
                        <p className="text-sm text-gray-500">/{card.public_slug}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      card.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {card.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 rounded-lg p-3 text-center">
                      <div className="flex items-center justify-center gap-2 text-gray-500 mb-1">
                        <Eye className="h-4 w-4" />
                        <span className="text-xs">Views</span>
                      </div>
                      <p className="text-xl font-bold text-gray-900">{card.view_count}</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3 text-center">
                      <div className="flex items-center justify-center gap-2 text-gray-500 mb-1">
                        <QrCode className="h-4 w-4" />
                        <span className="text-xs">QR Scans</span>
                      </div>
                      <p className="text-xl font-bold text-gray-900">{card.qr_scan_count || 0}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" className="gap-1" onClick={() => copyLink(card.public_slug)}>
                      <Copy className="h-3 w-3" />
                      Copy Link
                    </Button>
                    <a href={`/card/${card.public_slug}`} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" size="sm" className="gap-1">
                        <ExternalLink className="h-3 w-3" />
                        Preview
                      </Button>
                    </a>
                    <a href={exportApi.getQRCode(card.id)} download>
                      <Button variant="outline" size="sm" className="gap-1">
                        <Download className="h-3 w-3" />
                        QR Code
                      </Button>
                    </a>
                  </div>
                </div>

                <div className="flex border-t">
                  <Link to={`/cards/${card.id}`} className="flex-1">
                    <Button variant="ghost" className="w-full rounded-none gap-2">
                      <Edit className="h-4 w-4" />
                      Edit
                    </Button>
                  </Link>
                  <Button 
                    variant="ghost" 
                    className="flex-1 rounded-none text-red-600 hover:text-red-700 hover:bg-red-50 gap-2"
                    onClick={() => {
                      if (confirm('Are you sure you want to delete this card?')) {
                        deleteMutation.mutate(card.id)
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
              <CreditCard className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">No cards yet</h3>
            <p className="text-gray-500 text-center mb-4">
              Create your first digital business card to start sharing.
            </p>
            <Link to="/cards/new">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Create Card
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
