import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ImageIcon, Calendar, MapPin } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

export default async function MediaPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  // Fetch all media across all trips
  const { data: media } = await supabase
    .from("media")
    .select(`
      *,
      trips (
        id,
        title,
        destination
      )
    `)
    .order("uploaded_at", { ascending: false })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Thư viện ảnh</h1>
        <p className="text-muted-foreground">
          Tất cả ảnh và video từ các chuyến đi của bạn
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {media && media.length > 0 ? (
          media.map((item: any) => (
            <Link 
              key={item.id} 
              href={`/trips/${item.trip_id}/media`}
              className="group"
            >
              <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative aspect-square bg-muted">
                  {item.media_type === 'image' ? (
                    <Image
                      src={item.url}
                      alt={item.caption || 'Media'}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <ImageIcon className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                </div>
                <CardContent className="p-3">
                  {item.caption && (
                    <p className="text-sm font-medium line-clamp-2 mb-2">
                      {item.caption}
                    </p>
                  )}
                  {item.trips && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      <span className="line-clamp-1">{item.trips.title}</span>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(item.uploaded_at).toLocaleDateString('vi-VN')}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))
        ) : (
          <div className="col-span-full">
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <ImageIcon className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground text-center">
                  Chưa có ảnh nào. Hãy thêm ảnh vào chuyến đi của bạn!
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
