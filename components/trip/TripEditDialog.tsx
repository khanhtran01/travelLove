"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import DateInput from "@/components/ui/date-input"
import { Loader2, Upload, X, Trash2 } from "lucide-react"

// Define the trip schema (reused mostly from TripForm but could be separated)
const tripEditSchema = z.object({
  title: z.string().min(1, "Vui lòng nhập tên chuyến đi"),
  destination: z.string().min(1, "Vui lòng nhập địa điểm"),
  start_date: z.string().refine((date) => new Date(date).toString() !== 'Invalid Date', { message: "Ngày không hợp lệ" }),
  end_date: z.string().refine((date) => new Date(date).toString() !== 'Invalid Date', { message: "Ngày không hợp lệ" }),
  description: z.string().optional(),
  budget: z.coerce.number().min(0, "Ngân sách không được âm"),
}).refine((data) => new Date(data.start_date) <= new Date(data.end_date), {
  message: "Ngày kết thúc phải sau ngày bắt đầu",
  path: ["end_date"],
})

type TripEditFormValues = z.infer<typeof tripEditSchema>

interface Trip {
  id: string
  title: string
  destination: string
  start_date: string
  end_date: string
  cover_image_url: string | null
  status: "planning" | "ongoing" | "completed"
  description?: string
  total_budget?: number
}

interface TripEditDialogProps {
  trip: Trip
  trigger?: React.ReactNode
}

export function TripEditDialog({ trip, trigger }: TripEditDialogProps) {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [coverImage, setCoverImage] = useState<string | null>(trip.cover_image_url)
  const [fileToUpload, setFileToUpload] = useState<File | null>(null)
  const router = useRouter()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TripEditFormValues>({
    resolver: zodResolver(tripEditSchema) as any,
    defaultValues: {
      title: trip.title,
      destination: trip.destination,
      start_date: trip.start_date,
      end_date: trip.end_date,
      description: trip.description || "",
      budget: trip.total_budget || 0,
    },
  })

  // Handle file selection for cover image
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFileToUpload(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setCoverImage(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveCover = () => {
      setCoverImage(null)
      setFileToUpload(null)
  }

  const onSubmit = async (data: TripEditFormValues) => {
    setIsLoading(true)

    try {
      let coverUrl = trip.cover_image_url

      // 1. Upload new cover image if selected
      if (fileToUpload) {
          const formData = new FormData()
          formData.append("file", fileToUpload)
          formData.append("tripId", trip.id)

          // Importing action dynamically to avoid issues
          const { uploadMedia } = await import("@/app/actions/upload")
          const result = await uploadMedia(formData)
          
          if (result.error) {
             throw new Error("Failed to upload cover image: " + result.error)
          }
           
          // If successful, use the new URL
          if (result.media) {
             coverUrl = result.media.url
          }
      } else if (coverImage === null && trip.cover_image_url) {
          // If user removed the image
          coverUrl = null
      }

      // 2. Update Trip Data
      const response = await fetch(`/api/trips/${trip.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: data.title,
          destination: data.destination,
          start_date: data.start_date,
          end_date: data.end_date,
          description: data.description,
          total_budget: data.budget,
          cover_image_url: coverUrl,
        }),
      })

      if (!response.ok) {
         const res = await response.json()
        throw new Error(res.error || "Không thể cập nhật chuyến đi")
      }

      setOpen(false)
      setFileToUpload(null)
      router.refresh()
    } catch (error: any) {
      console.error(error)
      alert(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Cài đặt chuyến đi</DialogTitle>
          <DialogDescription>
            Chỉnh sửa thông tin và hình ảnh cho chuyến đi này.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Cover Image Uploader */}
            <div className="space-y-2">
                <Label>Ảnh bìa</Label>
                <div className="relative w-full h-40 bg-muted rounded-md overflow-hidden border border-dashed flex items-center justify-center group">
                    {coverImage ? (
                        <>
                            <img src={coverImage} alt="Cover" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                <Button 
                                    type="button" 
                                    variant="destructive" 
                                    size="icon" 
                                    onClick={handleRemoveCover}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </>
                    ) : (
                         <div className="text-center text-muted-foreground">
                            <Upload className="h-8 w-8 mx-auto mb-2 opacity-50" />
                            <span className="text-xs">Nhấn để tải lên ảnh bìa</span>
                         </div>
                    )}
                    
                    {!coverImage && (
                         <input 
                            type="file" 
                            accept="image/*"
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            onChange={handleFileChange}
                        />
                    )}
                </div>
            </div>

          <div className="space-y-2">
            <Label htmlFor="title">Tên chuyến đi</Label>
            <Input id="title" {...register("title")} />
            {errors.title && <p className="text-sm text-red-500">{errors.title.message}</p>}
          </div>

          <div className="space-y-2">
             <Label htmlFor="destination">Địa điểm</Label>
             <Input id="destination" {...register("destination")} />
             {errors.destination && <p className="text-sm text-red-500">{errors.destination.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start_date">Ngày bắt đầu</Label>
              <DateInput id="start_date" {...register("start_date")} />
              {errors.start_date && <p className="text-sm text-red-500">{errors.start_date.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="end_date">Ngày kết thúc</Label>
              <DateInput id="end_date" {...register("end_date")} />
              {errors.end_date && <p className="text-sm text-red-500">{errors.end_date.message}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="budget">Ngân sách (VND)</Label>
            <Input id="budget" type="number" {...register("budget")} />
             {errors.budget && <p className="text-sm text-red-500">{errors.budget.message}</p>}
          </div>

           <div className="space-y-2">
            <Label htmlFor="description">Mô tả</Label>
            <textarea 
                id="description" 
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                {...register("description")} 
            />
          </div>

          <DialogFooter>
             <Button type="button" variant="outline" onClick={() => setOpen(false)}>Hủy</Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Lưu thay đổi
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
