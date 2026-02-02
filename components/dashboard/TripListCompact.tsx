
"use client"

import Link from "next/link"
import { Calendar, MapPin, ArrowRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"
import { vi } from "date-fns/locale"

export default function TripListCompact({ trips, title, emptyMessage }: { trips: any[], title: string, emptyMessage: string }) {
  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg font-medium">{title}</CardTitle>
        <Link href="/trips" className="text-sm text-primary hover:underline flex items-center">
            Xem tất cả <ArrowRight className="ml-1 h-3 w-3" />
        </Link>
      </CardHeader>
      <CardContent>
        {trips.length === 0 ? (
            <p className="text-sm text-muted-foreground">{emptyMessage}</p>
        ) : (
            <div className="space-y-4">
                {trips.map(trip => (
                    <Link key={trip.id} href={`/trips/${trip.id}`} className="flex items-center gap-4 group">
                        <div className="h-12 w-12 rounded-md bg-muted overflow-hidden flex-none">
                            {trip.cover_image_url && (
                                <img src={trip.cover_image_url} alt={trip.title} className="h-full w-full object-cover group-hover:scale-105 transition-transform" />
                            )}
                        </div>
                        <div className="flex-1 min-w-0 space-y-1">
                            <p className="font-medium leading-none truncate group-hover:text-primary transition-colors">{trip.title}</p>
                            <div className="flex items-center text-xs text-muted-foreground">
                                <Calendar className="mr-1 h-3 w-3" />
                                <span>{format(new Date(trip.start_date), "dd/MM", { locale: vi })}</span>
                                <span className="mx-2">•</span>
                                <MapPin className="mr-1 h-3 w-3" />
                                <span className="truncate">{trip.destination}</span>
                            </div>
                        </div>
                        <Badge variant="outline" className="ml-auto text-xs whitespace-nowrap">
                            {trip.status === 'planning' ? 'Lên kế hoạch' : trip.status === 'ongoing' ? 'Đang đi' : 'Đã xong'}
                        </Badge>
                    </Link>
                ))}
            </div>
        )}
      </CardContent>
    </Card>
  )
}
