
import { createClient } from "@/lib/supabase/server"
import ProfileForm from "@/components/profile/ProfileForm"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Hồ sơ cá nhân - Travel Memories",
  description: "Quản lý thông tin cá nhân",
}

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Cài đặt tài khoản</h1>
      <ProfileForm user={user} />
    </div>
  )
}
