import { getCurrentUser } from "@/lib/auth/session"
import { redirect, notFound } from "next/navigation"
import { db } from "@/lib/db"
import { media, trips } from "@/lib/db/schema"
import { eq, and, desc } from "drizzle-orm"
import DomeGallery from "@/components/media/DomeGallery"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"

interface PageProps {
  params: Promise<{
    id: string
  }>
}

export default async function TripDomeGalleryPage({ params }: PageProps) {
  const user = await getCurrentUser()
  if (!user) {
    redirect("/login")
  }

  const { id } = await params

  // Verify trip details and user access
  const [trip] = await db
    .select()
    .from(trips)
    .where(and(eq(trips.id, id), eq(trips.user_id, user.id)))
    .limit(1)

  if (!trip) {
    redirect("/dashboard")
  }

  // Fetch media for the trip
  const tripMedia = await db
    .select()
    .from(media)
    .where(eq(media.trip_id, id))
    .orderBy(desc(media.uploaded_at))

  const galleryImages = tripMedia.map((item) => ({
    src: item.url,
    alt: item.caption || trip.title,
  }))

  return (
    <div className="h-screen w-full bg-black overflow-hidden flex flex-col -m-4 md:-m-6">
      <div className="absolute top-4 left-4 z-50">
        <Button
          variant="outline"
          size="sm"
          className="bg-background/50 hover:bg-background/80 backdrop-blur-sm"
          asChild
        >
          <Link href={`/trips/${id}/media`}>
            <ChevronLeft className="h-4 w-4 mr-1" />
            Quay lại
          </Link>
        </Button>
      </div>

      <div className="flex-1 w-full h-full">
        {galleryImages.length > 0 ? (
          <DomeGallery images={galleryImages} />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            Chưa có ảnh nào để hiển thị 3D.
          </div>
        )}
      </div>
    </div>
  )
}
