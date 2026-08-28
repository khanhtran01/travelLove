import { getCurrentUser } from "@/lib/auth/session"
import { redirect, notFound } from "next/navigation"
import { db } from "@/lib/db"
import { itineraryItems, trips } from "@/lib/db/schema"
import { eq, and, asc } from "drizzle-orm"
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

  // Verify trip belongs to user
  const [trip] = await db
    .select({ id: trips.id })
    .from(trips)
    .where(and(eq(trips.id, id), eq(trips.user_id, user.id)))
    .limit(1)

  if (!trip) {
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
