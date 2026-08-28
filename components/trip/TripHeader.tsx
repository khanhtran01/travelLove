
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Calendar, MapPin, ArrowLeft, Settings, Share } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"
import { vi } from "date-fns/locale"
import { cn } from "@/lib/utils"
import { TripEditDialog } from "./TripEditDialog"

interface Trip {
  id: string
  title: string
  destination: string
  start_date: string
  end_date: string
  cover_image_url: string | null
  status: "planning" | "ongoing" | "completed"
  description?: string | null
  total_budget?: number
}

export default function TripHeader({ trip }: { trip: Trip }) {
  const pathname = usePathname()
  
  const tabs = [
    { name: "Tổng quan", href: `/trips/${trip.id}` },
    { name: "Lịch trình", href: `/trips/${trip.id}/itinerary` },
    { name: "Chi phí", href: `/trips/${trip.id}/expenses` },
    { name: "Media", href: `/trips/${trip.id}/media` },
  ]
  
  // Helper to check active tab
  const isActive = (path: string) => {
      if (path === `/trips/${trip.id}` && pathname === `/trips/${trip.id}`) return true
      if (path !== `/trips/${trip.id}` && pathname.startsWith(path)) return true
      return false
  }

  return (
    <div className="relative">
      {/* Cover Image */}
      <div className="h-48 md:h-64 w-full bg-muted relative overflow-hidden">
        {trip.cover_image_url ? (
            <img 
               src={trip.cover_image_url} 
               alt={trip.title}
               className="h-full w-full object-cover"
             />
        ) : (
             <div className="h-full w-full bg-gradient-to-r from-blue-400 to-indigo-500" />
        )}
        <div className="absolute inset-0 bg-black/20" />
        
        <div className="absolute top-4 left-4">
             <Button variant="secondary" size="sm" asChild className="bg-white/80 hover:bg-white text-black">
                <Link href="/trips">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Quay lại
                </Link>
             </Button>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-12 relative z-10">
        <div className="bg-card rounded-lg shadow-sm border p-6">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div>
                     <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="bg-background text-sm">
                            {trip.status === 'planning' ? 'Lên kế hoạch' : trip.status === 'ongoing' ? 'Đang đi' : 'Đã kết thúc'}
                        </Badge>
                     </div>
                     <h1 className="text-3xl font-bold tracking-tight mb-2">{trip.title}</h1>
                     <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-muted-foreground">
                        <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            <span>{trip.destination}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span>
                                {format(new Date(trip.start_date), "dd/MM/yyyy", { locale: vi })}
                                {" - "}
                                {format(new Date(trip.end_date), "dd/MM/yyyy", { locale: vi })}
                            </span>
                        </div>
                     </div>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                        <Share className="mr-2 h-4 w-4" />
                        Chia sẻ
                    </Button>
                    <TripEditDialog 
                        trip={trip} 
                        trigger={
                            <Button variant="outline" size="sm">
                                <Settings className="mr-2 h-4 w-4" />
                                Cài đặt
                            </Button>
                        } 
                    />
                </div>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-1 mt-8 border-b overflow-x-auto">
                {tabs.map((tab) => (
                    <Link
                        key={tab.href}
                        href={tab.href}
                        className={cn(
                            "px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                            isActive(tab.href) 
                                ? "border-primary text-primary" 
                                : "border-transparent text-muted-foreground hover:text-foreground hover:border-gray-300"
                        )}
                    >
                        {tab.name}
                    </Link>
                ))}
            </div>
        </div>
      </div>
    </div>
  )
}
