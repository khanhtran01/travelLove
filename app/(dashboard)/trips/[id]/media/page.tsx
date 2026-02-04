
import { createClient } from "@/lib/supabase/server"
import MediaGallery from "@/components/media/MediaGallery"
import MediaUploader from "@/components/media/MediaUploader"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default async function MediaPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const supabase = await createClient()
  const { id } = await params
  
  const { data: media } = await supabase
    .from("media")
    .select("*")
    .eq("trip_id", id)
    .order("uploaded_at", { ascending: false })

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
                            <Link href={`/trips/${id}/media/gallery`}>
                                Xem 3D
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        <MediaGallery media={media || []} />
                    </CardContent>
                 </Card>
            </div>
       </div>
    </div>
  )
}
