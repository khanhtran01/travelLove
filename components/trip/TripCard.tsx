
"use client"

import Link from "next/link"
import { Calendar, MapPin, DollarSign } from "lucide-react"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"
import { vi } from "date-fns/locale"

// Define simplified Trip interface for the card
interface Trip {
  id: string
  title: string
  destination: string
  start_date: string
  end_date: string
  cover_image_url: string | null
  total_budget: number
  status: "planning" | "ongoing" | "completed"
}

export default function TripCard({ trip }: { trip: Trip }) {
  const getStatusColor = (status: string) => {
      switch(status) {
          case 'planning': return 'bg-blue-500 hover:bg-blue-600';
          case 'ongoing': return 'bg-green-500 hover:bg-green-600';
          case 'completed': return 'bg-gray-500 hover:bg-gray-600';
          default: return 'bg-primary';
      }
  }

  const getStatusText = (status: string) => {
      switch(status) {
          case 'planning': return 'Lên kế hoạch';
          case 'ongoing': return 'Đang đi';
          case 'completed': return 'Đã kết thúc';
          default: return status;
      }
  }

  return (
    <Link href={`/trips/${trip.id}`}>
      <Card className="overflow-hidden transition-all hover:shadow-lg h-full flex flex-col group">
        <div className="relative aspect-video w-full overflow-hidden bg-muted">
           {trip.cover_image_url ? (
             <img 
               src={trip.cover_image_url} 
               alt={trip.title}
               className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
             />
           ) : (
             <div className="flex h-full w-full items-center justify-center bg-gray-200 dark:bg-gray-800">
               <MapPin className="h-12 w-12 text-gray-400" />
             </div>
           )}
           <Badge className={`absolute top-2 right-2 ${getStatusColor(trip.status)}`}>
               {getStatusText(trip.status)}
           </Badge>
        </div>
        <CardHeader className="p-4 pb-2">
            <h3 className="font-bold text-lg leading-tight truncate">{trip.title}</h3>
            <div className="flex items-center text-sm text-muted-foreground">
                <MapPin className="mr-1 h-3 w-3" />
                <span className="truncate">{trip.destination}</span>
            </div>
        </CardHeader>
        <CardContent className="p-4 pt-0 pb-2 flex-1">
             <div className="flex items-center text-sm text-muted-foreground mt-2">
                <Calendar className="mr-2 h-4 w-4" />
                <span>
                    {format(new Date(trip.start_date), "dd/MM/yyyy", { locale: vi })}
                </span>
                <span className="mx-1">-</span>
                <span>
                    {format(new Date(trip.end_date), "dd/MM/yyyy", { locale: vi })}
                </span>
            </div>
            {trip.total_budget > 0 && (
                <div className="flex items-center text-sm font-medium mt-2 text-green-600 dark:text-green-400">
                    <DollarSign className="mr-2 h-4 w-4" />
                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(trip.total_budget)}
                </div>
            )}
        </CardContent>
      </Card>
    </Link>
  )
}
