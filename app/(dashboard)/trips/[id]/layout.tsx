import { getCurrentUser } from "@/lib/auth/session"
import { redirect, notFound } from "next/navigation"
import { db } from "@/lib/db"
import { trips } from "@/lib/db/schema"
import { eq, and } from "drizzle-orm"
import TripHeader from "@/components/trip/TripHeader"

export default async function TripLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ id: string }>
}) {
  const user = await getCurrentUser()
  if (!user) {
    redirect("/login")
  }

  const { id } = await params

  const [trip] = await db
    .select()
    .from(trips)
    .where(and(eq(trips.id, id), eq(trips.user_id, user.id)))
    .limit(1)

  if (!trip) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-muted/20 pb-10 -m-4 md:-m-6">
      <TripHeader
        trip={{
          ...trip,
          total_budget: Number(trip.total_budget || 0),
        }}
      />
      <div className="container mx-auto px-4 md:px-6 mt-6">
        {children}
      </div>
    </div>
  )
}
