import { getCurrentUser } from "@/lib/auth/session"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { trips, tripSharedWith } from "@/lib/db/schema"
import { eq, desc } from "drizzle-orm"
import TripCard from "@/components/trip/TripCard"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Plus, Users, Map } from "lucide-react"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Danh sách chuyến đi - Travel Memories",
  description: "Quản lý các chuyến đi của bạn",
}

export default async function TripsPage() {
  const user = await getCurrentUser()
  if (!user) {
    redirect("/login")
  }

  // 1. Owned trips
  const ownedTrips = await db
    .select()
    .from(trips)
    .where(eq(trips.user_id, user.id))
    .orderBy(desc(trips.start_date))

  // 2. Shared trips (shared with this user)
  const sharedTrips = await db
    .select({
      id: trips.id,
      user_id: trips.user_id,
      title: trips.title,
      description: trips.description,
      start_date: trips.start_date,
      end_date: trips.end_date,
      destination: trips.destination,
      cover_image_url: trips.cover_image_url,
      total_budget: trips.total_budget,
      actual_cost: trips.actual_cost,
      status: trips.status,
      created_at: trips.created_at,
      updated_at: trips.updated_at,
      sharedRole: tripSharedWith.role,
    })
    .from(tripSharedWith)
    .innerJoin(trips, eq(tripSharedWith.trip_id, trips.id))
    .where(eq(tripSharedWith.user_id, user.id))
    .orderBy(desc(trips.start_date))

  const totalTrips = ownedTrips.length + sharedTrips.length

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Chuyến Đi Của Tôi</h1>
          <p className="text-muted-foreground mt-1">
            Tổng cộng {totalTrips} chuyến hành trình ({ownedTrips.length} chuyến của bạn, {sharedTrips.length} được chia sẻ)
          </p>
        </div>
        <Button asChild>
          <Link href="/trips/new">
            <Plus className="mr-2 h-4 w-4" />
            Tạo chuyến đi
          </Link>
        </Button>
      </div>

      {totalTrips === 0 ? (
        <div className="flex min-h-[400px] flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center animate-in fade-in-50 bg-card">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Plus className="h-6 w-6 text-primary" />
          </div>
          <h3 className="mt-4 text-lg font-semibold">Chưa có chuyến đi nào</h3>
          <p className="mb-4 mt-2 text-sm text-muted-foreground max-w-sm">
            Hãy bắt đầu lên kế hoạch cho chuyến hành trình tiếp theo của bạn cùng người ấy.
          </p>
          <Button asChild>
            <Link href="/trips/new">Tạo chuyến đi đầu tiên</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Owned Trips Section */}
          {ownedTrips.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Map className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold">Chuyến đi của bạn ({ownedTrips.length})</h2>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {ownedTrips.map((trip) => (
                  <TripCard
                    key={trip.id}
                    trip={{
                      ...trip,
                      total_budget: Number(trip.total_budget || 0),
                      isShared: false,
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Shared Trips Section */}
          {sharedTrips.length > 0 && (
            <div className="space-y-4 pt-4 border-t">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold">Được chia sẻ với bạn ({sharedTrips.length})</h2>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {sharedTrips.map((trip) => (
                  <TripCard
                    key={trip.id}
                    trip={{
                      ...trip,
                      total_budget: Number(trip.total_budget || 0),
                      isShared: true,
                      sharedRole: trip.sharedRole,
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
