"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Users, UserPlus, Trash2, Loader2, Crown, Shield, Eye, CheckCircle2, AlertCircle } from "lucide-react"

interface Member {
  id: string
  user_id: string
  role: "owner" | "editor" | "viewer"
  email: string
  full_name: string | null
  avatar_url: string | null
}

interface TripShareDialogProps {
  tripId: string
  tripTitle: string
}

export function TripShareDialog({ tripId, tripTitle }: TripShareDialogProps) {
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState("")
  const [role, setRole] = useState<"editor" | "viewer">("editor")
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [owner, setOwner] = useState<any>(null)
  const [members, setMembers] = useState<Member[]>([])
  const [isOwner, setIsOwner] = useState(false)
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null)
  const router = useRouter()

  const fetchMembers = async () => {
    setIsFetching(true)
    try {
      const res = await fetch(`/api/trips/${tripId}/members`)
      if (res.ok) {
        const data = await res.json()
        setOwner(data.owner)
        setMembers(data.members || [])
        setIsOwner(data.isOwner || false)
      }
    } catch (e) {
      console.error("Failed to load trip members:", e)
    } finally {
      setIsFetching(false)
    }
  }

  useEffect(() => {
    if (open) {
      fetchMembers()
      setStatus(null)
      setEmail("")
    }
  }, [open, tripId])

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !email.includes("@")) return

    setIsLoading(true)
    setStatus(null)

    try {
      const response = await fetch(`/api/trips/${tripId}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), role }),
      })

      const res = await response.json()

      if (!response.ok) {
        throw new Error(res.error || "Không thể thêm thành viên")
      }

      setStatus({ type: "success", message: res.message || "Đã thêm thành viên thành công!" })
      setEmail("")
      fetchMembers()
      router.refresh()
    } catch (error: any) {
      setStatus({ type: "error", message: error.message })
    } finally {
      setIsLoading(false)
    }
  }

  const handleRemoveMember = async (member: Member) => {
    if (!confirm(`Bạn có chắc muốn xóa "${member.full_name || member.email}" khỏi chuyến đi?`)) {
      return
    }

    setDeletingId(member.id)
    setStatus(null)

    try {
      const response = await fetch(`/api/trips/${tripId}/members/${member.id}`, {
        method: "DELETE",
      })

      const res = await response.json()
      if (!response.ok) {
        throw new Error(res.error || "Không thể xóa thành viên")
      }

      setStatus({ type: "success", message: "Đã xóa thành viên khỏi chuyến đi" })
      fetchMembers()
      router.refresh()
    } catch (error: any) {
      setStatus({ type: "error", message: error.message })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5">
          <Users className="h-4 w-4 text-primary" />
          <span>Chia sẻ</span>
          {members.length > 0 && (
            <Badge variant="secondary" className="ml-1 px-1.5 py-0 text-xs">
              {members.length + 1}
            </Badge>
          )}
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Users className="h-5 w-5 text-primary" />
            Chia sẻ chuyến đi
          </DialogTitle>
          <DialogDescription>
            Cùng người yêu hoặc bạn đồng hành lên lịch trình và quản lý chuyến đi &quot;{tripTitle}&quot;.
          </DialogDescription>
        </DialogHeader>

        {/* Invite Form (only for owner) */}
        {isOwner ? (
          <form onSubmit={handleAddMember} className="space-y-3 pt-2">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex-1 space-y-1">
                <Label htmlFor="member-email" className="text-xs">
                  Email người muốn mời
                </Label>
                <Input
                  id="member-email"
                  type="email"
                  placeholder="nguoiyeu@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                />
              </div>

              <div className="w-full sm:w-[130px] space-y-1">
                <Label htmlFor="member-role" className="text-xs">
                  Quyền
                </Label>
                <select
                  id="member-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as any)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={isLoading}
                >
                  <option value="editor">Chỉnh sửa</option>
                  <option value="viewer">Chỉ xem</option>
                </select>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={isLoading || !email}>
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="mr-2 h-4 w-4" />
              )}
              Mời vào chuyến đi
            </Button>
          </form>
        ) : (
          <div className="p-3 bg-muted rounded-md text-xs text-muted-foreground">
            Bạn đang tham gia chuyến đi này với tư cách thành viên.
          </div>
        )}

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
            <span className="text-xs leading-tight">{status.message}</span>
          </div>
        )}

        {/* Member List */}
        <div className="space-y-3 pt-3 border-t">
          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Thành viên trong chuyến đi ({members.length + 1})
          </Label>

          {isFetching ? (
            <div className="flex items-center justify-center py-6 text-muted-foreground text-sm">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Đang tải danh sách thành viên...
            </div>
          ) : (
            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {/* Owner */}
              {owner && (
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-primary/5 border border-primary/20">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs flex-shrink-0">
                      {owner.full_name?.charAt(0).toUpperCase() || owner.email?.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium leading-none truncate">
                        {owner.full_name || "Chủ chuyến đi"}
                      </p>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">{owner.email}</p>
                    </div>
                  </div>
                  <Badge variant="default" className="flex items-center gap-1 text-xs">
                    <Crown className="h-3 w-3" />
                    Chủ sở hữu
                  </Badge>
                </div>
              )}

              {/* Shared Members */}
              {members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-2.5 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground font-bold text-xs flex-shrink-0">
                      {member.full_name?.charAt(0).toUpperCase() || member.email?.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium leading-none truncate">
                        {member.full_name || member.email.split("@")[0]}
                      </p>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">{member.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="flex items-center gap-1 text-xs font-normal">
                      {member.role === "editor" ? (
                        <>
                          <Shield className="h-3 w-3 text-blue-500" />
                          Chỉnh sửa
                        </>
                      ) : (
                        <>
                          <Eye className="h-3 w-3 text-gray-500" />
                          Chỉ xem
                        </>
                      )}
                    </Badge>

                    {isOwner && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={() => handleRemoveMember(member)}
                        disabled={deletingId === member.id}
                        title="Xóa thành viên"
                      >
                        {deletingId === member.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
