import { getCurrentUser } from "@/lib/auth/session"
import { redirect, notFound } from "next/navigation"
import { db } from "@/lib/db"
import { media } from "@/lib/db/schema"
import { eq, desc } from "drizzle-orm"
import { getTripWithUserRole } from "@/lib/auth/trip-access"
import MediaGallery from "@/components/media/MediaGallery"
import MediaUploader from "@/components/media/MediaUploader"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default async function TripMediaPage({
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

  const tripMedia = await db
    .select()
    .from(media)
    .where(eq(media.trip_id, id))
    .orderBy(desc(media.uploaded_at))

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-3">
        {/* Upload Section */}
        <div className="md:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Tải lên</CardTitle>
            </CardHeader>
            <CardContent>
              <MediaUploader tripId={id} />
            </CardContent>
          </Card>
        </div>

        {/* Gallery Section */}
        <div className="md:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Thư viện</CardTitle>
              <Button variant="outline" size="sm" asChild>
                <Link href={`/trips/${id}/media/gallery`}>Xem 3D</Link>
              </Button>
            </CardHeader>
            <CardContent>
              <MediaGallery media={tripMedia} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
