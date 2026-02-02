
"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import DateInput from "@/components/ui/date-input"
import { Loader2 } from "lucide-react"

// If Textarea component doesn't exist, we can use a standard textarea styled
const tripSchema = z.object({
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

type TripFormValues = z.infer<typeof tripSchema>

export default function TripForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TripFormValues>({
    resolver: zodResolver(tripSchema),
    defaultValues: {
      budget: 0,
    }
  })

  const onSubmit = async (data: TripFormValues) => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/trips", {
        method: "POST",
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
        }),
      })

      if (!response.ok) {
        const res = await response.json()
        throw new Error(res.error || "Không thể tạo chuyến đi")
      }

      router.push("/trips")
      router.refresh()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Thông Tin Chuyến Đi</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Tên chuyến đi</Label>
            <Input id="title" placeholder="VD: Đà Lạt 3 ngày 2 đêm" {...register("title")} />
            {errors.title && <p className="text-sm text-red-500">{errors.title.message}</p>}
          </div>

          <div className="space-y-2">
             <Label htmlFor="destination">Địa điểm</Label>
             <Input id="destination" placeholder="VD: Đà Lạt, Lâm Đồng" {...register("destination")} />
             {errors.destination && <p className="text-sm text-red-500">{errors.destination.message}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start_date">Ngày bắt đầu</Label>
              <DateInput id="start_date" {...register("start_date")} />
              {errors.start_date && <p className="text-sm text-destructive">{errors.start_date.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="end_date">Ngày kết thúc</Label>
              <DateInput id="end_date" {...register("end_date")} />
              {errors.end_date && <p className="text-sm text-destructive">{errors.end_date.message}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="budget">Ngân sách dự kiến (VND)</Label>
            <Input id="budget" type="number" placeholder="0" {...register("budget")} />
            {errors.budget && <p className="text-sm text-red-500">{errors.budget.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Mô tả / Ghi chú</Label>
            <textarea 
                id="description" 
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Ghi chú thêm về chuyến đi..." 
                {...register("description")} 
            />
            {errors.description && <p className="text-sm text-red-500">{errors.description.message}</p>}
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}
          
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Tạo Chuyến Đi
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
