
"use client"

import { cn } from "@/lib/utils"
import { MapPin, Clock, Utensils, Hotel, Car, Star, Navigation, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { useRouter } from "next/navigation"

interface ItineraryItem {
  id: string
  time: string | null
  location_name: string
  activity_type: string
  notes: string | null
  estimated_cost: number
}

export default function ItineraryItemCard({ 
  item, 
  onEdit, 
  onDelete 
}: { 
  item: ItineraryItem,
  onEdit?: (item: ItineraryItem) => void,
  onDelete?: (id: string) => void
}) {
  const [isDeleting, setIsDeleting] = useState(false)
  const router = useRouter()

  const getIcon = (type: string) => {
    switch (type) {
      case 'dining': return <Utensils className="h-4 w-4" />;
      case 'accommodation': return <Hotel className="h-4 w-4" />;
      case 'transport': return <Car className="h-4 w-4" />;
      case 'other': return <Star className="h-4 w-4" />;
      default: return <MapPin className="h-4 w-4" />;
    }
  }

  const getTypeColor = (type: string) => {
     switch (type) {
      case 'dining': return 'bg-orange-100 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400';
      case 'accommodation': return 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400';
      case 'transport': return 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400';
      case 'other': return 'bg-purple-100 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400';
      default: return 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400';
    }
  }

  const handleDelete = async () => {
    if (!confirm("Bạn có chắc muốn xóa hoạt động này?")) return
    
    setIsDeleting(true)
    try {
      const response = await fetch(`/api/itinerary/${item.id}`, {
        method: "DELETE"
      })
      
      if (!response.ok) throw new Error("Failed to delete")
      
      router.refresh()
      if (onDelete) onDelete(item.id)
    } catch (error) {
      alert("Không thể xóa hoạt động")
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="flex gap-4 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors group">
      <div className="flex-none flex flex-col items-center gap-1 min-w-[3rem]">
        <span className="text-sm font-bold text-muted-foreground">
            {item.time ? item.time.slice(0, 5) : "--:--"}
        </span>
        <div className={cn("p-2 rounded-full", getTypeColor(item.activity_type))}>
            {getIcon(item.activity_type)}
        </div>
      </div>
      <div className="flex-1 space-y-1">
        <h4 className="font-semibold">{item.location_name}</h4>
        {item.notes && <p className="text-sm text-muted-foreground">{item.notes}</p>}
        {item.estimated_cost > 0 && (
            <p className="text-xs font-medium text-green-600">
                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.estimated_cost)}
            </p>
        )}
      </div>
      <div className="flex-none flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
         <Button 
           variant="ghost" 
           size="icon" 
           className="h-8 w-8"
           onClick={() => onEdit?.(item)}
         >
           <Pencil className="h-4 w-4" />
         </Button>
         <Button 
           variant="ghost" 
           size="icon" 
           className="h-8 w-8 text-destructive hover:text-destructive"
           onClick={handleDelete}
           disabled={isDeleting}
         >
           <Trash2 className="h-4 w-4" />
         </Button>
      </div>
    </div>
  )
}
