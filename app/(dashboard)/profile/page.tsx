import { getCurrentUser } from "@/lib/auth/session"
import { redirect } from "next/navigation"
import ProfileForm from "@/components/profile/ProfileForm"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Hồ sơ cá nhân - Travel Memories",
  description: "Quản lý thông tin cá nhân",
}

export default async function ProfilePage() {
  const user = await getCurrentUser()
  if (!user) {
    redirect("/login")
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Hồ sơ cá nhân</h1>
      <ProfileForm user={user} />
    </div>
  )
}
