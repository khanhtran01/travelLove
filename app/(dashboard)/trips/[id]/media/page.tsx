
import { createClient } from "@/lib/supabase/server"
import MediaGallery from "@/components/media/MediaGallery"
import MediaUploader from "@/components/media/MediaUploader"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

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
                    <CardHeader>
                        <CardTitle>Thư viện</CardTitle>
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
