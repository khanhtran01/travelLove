import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth/session"
import { db } from "@/lib/db"
import { media, trips } from "@/lib/db/schema"
import { eq, and } from "drizzle-orm"
import { v2 as cloudinary } from "cloudinary"
import "@/lib/cloudinary/config"

export async function POST(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const tripId = formData.get("tripId") as string

    if (!file || !tripId) {
      return NextResponse.json({ error: "Missing file or tripId" }, { status: 400 })
    }

    // Verify trip ownership
    const [trip] = await db
      .select({ id: trips.id })
      .from(trips)
      .where(and(eq(trips.id, tripId), eq(trips.user_id, user.id)))
      .limit(1)

    if (!trip) {
      return NextResponse.json(
        { error: "Trip not found or unauthorized" },
        { status: 404 }
      )
    }

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Upload to Cloudinary
    const uploadResult: any = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder: `trips/${tripId}`,
            resource_type: "auto",
          },
          (error, result) => {
            if (error) reject(error)
            else resolve(result)
          }
        )
        .end(buffer)
    })

    const isVideo = uploadResult.resource_type === "video" || file.type.startsWith("video")

    // Save metadata to Neon
    const [newMedia] = await db
      .insert(media)
      .values({
        trip_id: tripId,
        cloudinary_public_id: uploadResult.public_id,
        url: uploadResult.secure_url,
        thumbnail_url: uploadResult.secure_url,
        type: isVideo ? "video" : "image",
        uploaded_at: new Date(),
      })
      .returning()

    return NextResponse.json(newMedia)
  } catch (error: any) {
    console.error("Upload API error:", error)
    return NextResponse.json(
      { error: error.message || "Upload failed" },
      { status: 500 }
    )
  }
}
