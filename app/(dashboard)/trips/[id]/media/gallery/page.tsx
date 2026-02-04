
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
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
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  // Fetch trip details
  const { data: trip } = await supabase
    .from("trips")
    .select("title")
    .eq("id", id)
    .single()

  if (!trip) {
    redirect("/dashboard")
  }

  // Fetch media for the trip
  const { data: media } = await supabase
    .from("media")
    .select("*")
    .eq("trip_id", id)
    .order("uploaded_at", { ascending: false })

  const galleryImages = media?.map(item => ({
    src: item.url,
    alt: item.caption || trip.title
  })) || []

  return (
    <div className="h-screen w-full bg-black overflow-hidden flex flex-col">
      <div className="absolute top-4 left-4 z-50">
        <Button variant="outline" size="sm" className="bg-background/50 hover:bg-background/80 backdrop-blur-sm" asChild>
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
            Chưa có ảnh nào để hiển thị.
          </div>
        )}
      </div>
    </div>
  )
}
