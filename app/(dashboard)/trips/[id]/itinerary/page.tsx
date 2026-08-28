import { getCurrentUser } from "@/lib/auth/session"
import { redirect, notFound } from "next/navigation"
import { db } from "@/lib/db"
import { itineraryItems } from "@/lib/db/schema"
import { eq, asc } from "drizzle-orm"
import { getTripWithUserRole } from "@/lib/auth/trip-access"
import ItineraryTimeline from "@/components/itinerary/ItineraryTimeline"

export default async function ItineraryPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await getCurrentUser()
  if (!user) {
    redirect("/login")
  }

  const { id } = await params

  // Verify trip access (owner or shared member)
  const { hasAccess, trip } = await getTripWithUserRole(id, user.id)

  if (!hasAccess || !trip) {
    notFound()
  }

  const items = await db
    .select()
    .from(itineraryItems)
    .where(eq(itineraryItems.trip_id, id))
    .orderBy(asc(itineraryItems.day_number), asc(itineraryItems.order_index), asc(itineraryItems.time))

  return (
    <div className="space-y-6">
      <ItineraryTimeline
        items={items.map((item) => ({
          ...item,
          estimated_cost: Number(item.estimated_cost || 0),
        }))}
        tripId={id}
      />
    </div>
  )
}
