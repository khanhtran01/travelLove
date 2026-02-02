
"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import TimeInput from "@/components/ui/time-input"
import { Loader2 } from "lucide-react"


const itemSchema = z.object({
  location_name: z.string().min(1, "Vui lòng nhập tên địa điểm/hoạt động"),
  day_number: z.coerce.number().min(1, "Ngày không hợp lệ"),
  time: z.string().optional(),
  activity_type: z.enum(['sightseeing', 'dining', 'accommodation', 'transport', 'other']),
  estimated_cost: z.coerce.number().min(0).default(0),
  notes: z.string().optional(),
})

type ItemFormValues = z.infer<typeof itemSchema>

interface ItineraryItem {
  id: string
  location_name: string
  day_number: number
  time: string | null
  activity_type: string
  estimated_cost: number
  notes: string | null
}

interface ItineraryFormProps {
  tripId: string
  dayNumber?: number
  editItem?: ItineraryItem | null
  onSuccess: () => void
}

export default function ItineraryForm({ tripId, dayNumber = 1, editItem, onSuccess }: ItineraryFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ItemFormValues>({
    resolver: zodResolver(itemSchema) as any,
    defaultValues: editItem ? {
      location_name: editItem.location_name,
      day_number: editItem.day_number,
      time: editItem.time || '',
      activity_type: editItem.activity_type as any,
      estimated_cost: editItem.estimated_cost,
      notes: editItem.notes || '',
    } : {
      day_number: dayNumber,
      activity_type: 'sightseeing',
      estimated_cost: 0,
    }
  })

  const onSubmit = async (data: ItemFormValues) => {
    setIsLoading(true)
    setError(null)

    try {
      if (editItem) {
        // Update existing item
        const response = await fetch(`/api/itinerary/${editItem.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        })

        if (!response.ok) {
          throw new Error("Không thể cập nhật hoạt động")
        }
      } else {
        // Create new item
        const order_index = Math.floor(Date.now() / 1000)

        const response = await fetch(`/api/trips/${tripId}/itinerary`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...data,
            order_index,
          }),
        })

        if (!response.ok) {
          throw new Error("Không thể thêm hoạt động")
        }
      }

      router.refresh()
      reset()
      onSuccess()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="location_name">Tên địa điểm / Hoạt động</Label>
        <Input id="location_name" placeholder="VD: Tháp Eiffel, Ăn tối..." {...register("location_name")} />
        {errors.location_name && <p className="text-sm text-red-500">{errors.location_name.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
            <Label htmlFor="day_number">Ngày số</Label>
            <Input id="day_number" type="number" min={1} {...register("day_number")} />
             {errors.day_number && <p className="text-sm text-destructive">{errors.day_number.message}</p>}
        </div>
        <div className="space-y-2">
            <Label htmlFor="time">Thời gian (24h)</Label>
            <TimeInput id="time" {...register("time")} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="activity_type">Loại hoạt động</Label>
        <select 
            id="activity_type" 
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            {...register("activity_type")}
        >
            <option value="sightseeing">🏛️ Tham quan</option>
            <option value="dining">🍜 Ăn uống</option>
            <option value="accommodation">🏨 Khách sạn</option>
            <option value="transport">🚗 Di chuyển</option>
            <option value="other">⭐ Khác</option>
        </select>
        {errors.activity_type && <p className="text-sm text-red-500">{errors.activity_type.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="estimated_cost">Chi phí dự kiến (VND)</Label>
        <Input id="estimated_cost" type="number" {...register("estimated_cost")} />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="notes">Ghi chú</Label>
        <Input id="notes" placeholder="Ghi chú thêm..." {...register("notes")} />
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}
      
      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        {editItem ? 'Cập Nhật' : 'Thêm Hoạt Động'}
      </Button>
    </form>
  )
}
