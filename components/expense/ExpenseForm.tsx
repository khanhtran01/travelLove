
"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"

const expenseSchema = z.object({
  category: z.enum(['food', 'transport', 'accommodation', 'activities', 'shopping', 'other']),
  amount: z.coerce.number().min(1, "Số tiền phải lớn hơn 0"),
  currency: z.string().default('VND'),
  description: z.string().optional(),
  date: z.string().refine((date) => new Date(date).toString() !== 'Invalid Date', { message: "Ngày không hợp lệ" }),
  paid_by: z.string().optional(),
})

type ExpenseFormValues = z.infer<typeof expenseSchema>

interface ExpenseFormProps {
  tripId: string
  onSuccess: () => void
}

export default function ExpenseForm({ tripId, onSuccess }: ExpenseFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema) as any,
    defaultValues: {
      category: 'food',
      amount: 0,
      currency: 'VND',
      date: new Date().toISOString().split('T')[0],
      paid_by: 'Cùng trả'
    }
  })

  const onSubmit = async (data: ExpenseFormValues) => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/trips/${tripId}/expenses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        throw new Error("Không thể thêm chi tiêu")
      }

      router.refresh()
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
        <Label htmlFor="category">Danh mục</Label>
        <select 
            id="category"
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            {...register("category")}
        >
            <option value="food">🍔 Ăn uống</option>
            <option value="transport">🚕 Di chuyển</option>
            <option value="accommodation">🏨 Khách sạn</option>
            <option value="activities">🎡 Hoạt động/Vui chơi</option>
            <option value="shopping">🛍️ Mua sắm</option>
            <option value="other">📦 Khác</option>
        </select>
        {errors.category && <p className="text-sm text-red-500">{errors.category.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
            <Label htmlFor="amount">Số tiền</Label>
            <Input id="amount" type="number" {...register("amount")} />
            {errors.amount && <p className="text-sm text-red-500">{errors.amount.message}</p>}
        </div>
        <div className="space-y-2">
            <Label htmlFor="currency">Tiền tệ</Label>
            <Input id="currency" defaultValue="VND" {...register("currency")} />
        </div>
      </div>

       <div className="space-y-2">
            <Label htmlFor="date">Ngày</Label>
            <Input id="date" type="date" {...register("date")} />
            {errors.date && <p className="text-sm text-red-500">{errors.date.message}</p>}
        </div>

      <div className="space-y-2">
        <Label htmlFor="description">Mô tả</Label>
        <Input id="description" placeholder="Chi tiết chi tiêu..." {...register("description")} />
      </div>

      <div className="space-y-2">
        <Label>Người trả</Label>
        <div className="flex gap-4">
             <label className="flex items-center space-x-2">
                <input type="radio" value="Anh" {...register("paid_by")} className="accent-primary" />
                <span>Anh</span>
             </label>
             <label className="flex items-center space-x-2">
                <input type="radio" value="Em" {...register("paid_by")} className="accent-primary" />
                <span>Em</span>
             </label>
             <label className="flex items-center space-x-2">
                <input type="radio" value="Cùng trả" {...register("paid_by")} className="accent-primary" />
                <span>Cùng trả</span>
             </label>
        </div>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}
      
      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        Lưu Chi Tiêu
      </Button>
    </form>
  )
}
