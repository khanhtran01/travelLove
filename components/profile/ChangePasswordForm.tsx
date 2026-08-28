"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, CheckCircle2, AlertCircle } from "lucide-react"

const passwordSchema = z
  .object({
    current_password: z.string().min(1, "Vui lòng nhập mật khẩu hiện tại"),
    new_password: z.string().min(6, "Mật khẩu mới phải có ít nhất 6 ký tự"),
    confirm_password: z.string().min(6, "Mật khẩu xác nhận phải có ít nhất 6 ký tự"),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: "Mật khẩu mới không khớp",
    path: ["confirm_password"],
  })

type PasswordFormValues = z.infer<typeof passwordSchema>

export default function ChangePasswordForm() {
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
  })

  const onSubmit = async (data: PasswordFormValues) => {
    setIsLoading(true)
    setStatus(null)

    try {
      const response = await fetch("/api/user/password", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          current_password: data.current_password,
          new_password: data.new_password,
        }),
      })

      const res = await response.json()

      if (!response.ok) {
        throw new Error(res.error || "Không thể đổi mật khẩu")
      }

      setStatus({ type: "success", message: "Đổi mật khẩu thành công!" })
      reset()
      setTimeout(() => {
        setIsOpen(false)
        setStatus(null)
      }, 2000)
    } catch (error: any) {
      setStatus({ type: "error", message: error.message })
    } finally {
      setIsLoading(false)
    }
  }

  if (!isOpen) {
    return (
      <Button variant="outline" onClick={() => setIsOpen(true)}>
        Đổi mật khẩu
      </Button>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2 max-w-md">
      <div className="space-y-2">
        <Label htmlFor="current_password">Mật khẩu hiện tại</Label>
        <Input
          id="current_password"
          type="password"
          placeholder="••••••"
          {...register("current_password")}
        />
        {errors.current_password && (
          <p className="text-sm text-destructive">{errors.current_password.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="new_password">Mật khẩu mới</Label>
        <Input
          id="new_password"
          type="password"
          placeholder="••••••"
          {...register("new_password")}
        />
        {errors.new_password && (
          <p className="text-sm text-destructive">{errors.new_password.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirm_password">Xác nhận mật khẩu mới</Label>
        <Input
          id="confirm_password"
          type="password"
          placeholder="••••••"
          {...register("confirm_password")}
        />
        {errors.confirm_password && (
          <p className="text-sm text-destructive">{errors.confirm_password.message}</p>
        )}
      </div>

      {status && (
        <div
          className={`p-3 rounded-md flex items-center gap-2 text-sm ${
            status.type === "success"
              ? "bg-green-50 text-green-700 border border-green-200 dark:bg-green-950/50 dark:text-green-300"
              : "bg-destructive/10 text-destructive border border-destructive/20"
          }`}
        >
          {status.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
          )}
          <span>{status.message}</span>
        </div>
      )}

      <div className="flex gap-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Cập nhật mật khẩu
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            setIsOpen(false)
            reset()
            setStatus(null)
          }}
        >
          Hủy
        </Button>
      </div>
    </form>
  )
}
