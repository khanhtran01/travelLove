
"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"

const profileSchema = z.object({
  full_name: z.string().min(2, "Tên phải có ít nhất 2 ký tự"),
  email: z.string().email().optional(), // Read only usually
})

type ProfileFormValues = z.infer<typeof profileSchema>

export default function ProfileForm({ user }: { user: any }) {
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: user.user_metadata.full_name || "",
      email: user.email,
    }
  })

  const onSubmit = async (data: ProfileFormValues) => {
    setIsLoading(true)
    setMessage(null)

    try {
      const { error } = await supabase.auth.updateUser({
        data: { full_name: data.full_name }
      })

      if (error) throw error

      // Also update users table if we have a trigger or manually
      const { error: dbError } = await supabase
        .from('users')
        .update({ full_name: data.full_name })
        .eq('id', user.id)

      if (dbError) {
         // If user record doesn't exist, we might need to insert it, but usually auth trigger handles it
         console.error(dbError)
      }

      setMessage("Cập nhật thành công!")
      router.refresh()
    } catch (error: any) {
      setMessage(`Lỗi: ${error.message}`)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Thông tin cá nhân</CardTitle>
        <CardDescription>Cập nhật thông tin hiển thị của bạn</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={user.email} disabled />
            <p className="text-xs text-muted-foreground">Email không thể thay đổi</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="full_name">Họ và tên</Label>
            <Input id="full_name" {...register("full_name")} />
            {errors.full_name && <p className="text-sm text-red-500">{errors.full_name.message}</p>}
          </div>

          {message && (
             <p className={`text-sm ${message.includes("Lỗi") ? "text-red-500" : "text-green-500"}`}>
                {message}
             </p>
          )}

          <Button type="submit" disabled={isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Lưu thay đổi
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
