import { getCurrentUser } from "@/lib/auth/session"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { media, trips } from "@/lib/db/schema"
import { eq, desc } from "drizzle-orm"
import { Card, CardContent } from "@/components/ui/card"
import { ImageIcon, MapPin, Play } from "lucide-react"
import Link from "next/link"

export default async function MediaPage() {
  const user = await getCurrentUser()
  if (!user) {
    redirect("/login")
  }

  // Fetch all media across user's trips
  const allMedia = await db
    .select({
      id: media.id,
      trip_id: media.trip_id,
      url: media.url,
      thumbnail_url: media.thumbnail_url,
      type: media.type,
      caption: media.caption,
      uploaded_at: media.uploaded_at,
      trip_title: trips.title,
      trip_destination: trips.destination,
    })
    .from(media)
    .innerJoin(trips, eq(media.trip_id, trips.id))
    .where(eq(trips.user_id, user.id))
    .orderBy(desc(media.uploaded_at))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Thư viện ảnh</h1>
        <p className="text-muted-foreground">
          Tất cả ảnh và video từ các chuyến đi của bạn
        </p>
      </div>

      <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {allMedia && allMedia.length > 0 ? (
          allMedia.map((item) => (
            <Link
              key={item.id}
              href={`/trips/${item.trip_id}/media`}
              className="group"
            >
              <Card className="overflow-hidden hover:shadow-lg transition-shadow h-full flex flex-col">
                <div className="relative aspect-square bg-muted overflow-hidden">
                  <img
                    src={item.url}
                    alt={item.caption || item.trip_title || "Media"}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {item.type === "video" && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                      <div className="bg-black/60 rounded-full p-2 text-white">
                        <Play className="h-6 w-6 fill-current" />
                      </div>
                    </div>
                  )}
                </div>
                <CardContent className="p-3 flex-1 flex flex-col justify-between">
                  {item.caption ? (
                    <p className="text-sm font-medium line-clamp-2 mb-1">
                      {item.caption}
                    </p>
                  ) : null}
                  <div className="mt-auto pt-1">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3 flex-shrink-0" />
                      <span className="line-clamp-1">{item.trip_title}</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {new Date(item.uploaded_at).toLocaleDateString("vi-VN")}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        ) : (
          <div className="col-span-full">
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <ImageIcon className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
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
