import { db } from "@/lib/db"
import { trips, tripSharedWith } from "@/lib/db/schema"
import { eq, and, or } from "drizzle-orm"

export type TripRole = "owner" | "editor" | "viewer"

export async function getTripWithUserRole(tripId: string, userId: string) {
  // Check if user is owner
  const [trip] = await db
    .select()
    .from(trips)
    .where(eq(trips.id, tripId))
    .limit(1)

  if (!trip) {
    return { trip: null, role: null, hasAccess: false, isOwner: false, canEdit: false }
  }

  if (trip.user_id === userId) {
    return {
      trip,
      role: "owner" as TripRole,
      hasAccess: true,
      isOwner: true,
      canEdit: true,
    }
  }

  // Check if user is in trip_shared_with
  const [shared] = await db
    .select()
    .from(tripSharedWith)
    .where(and(eq(tripSharedWith.trip_id, tripId), eq(tripSharedWith.user_id, userId)))
    .limit(1)

  if (shared) {
    const role = shared.role as TripRole
    return {
      trip,
      role,
      hasAccess: true,
      isOwner: false,
      canEdit: role === "editor" || role === "owner",
    }
  }

  return { trip: null, role: null, hasAccess: false, isOwner: false, canEdit: false }
}
