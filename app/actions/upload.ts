
'use server'

import { createClient } from "@/lib/supabase/server"
import { v2 as cloudinary } from 'cloudinary'
import '@/lib/cloudinary/config'

export async function uploadMedia(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Unauthorized" }
  }

  const file = formData.get('file') as File
  const tripId = formData.get('tripId') as string

  if (!file || !tripId) {
    return { error: "Missing file or tripId" }
  }

  try {
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Upload to Cloudinary
    const uploadResult: any = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          folder: `trips/${tripId}`,
          resource_type: "auto",
        },
        (error, result) => {
          if (error) reject(error)
          else resolve(result)
        }
      ).end(buffer)
    })

    // Save metadata to Supabase
    const { data: media, error } = await supabase
        .from('media')
        .insert({
            trip_id: tripId,
            cloudinary_public_id: uploadResult.public_id,
            url: uploadResult.secure_url,
            thumbnail_url: uploadResult.secure_url,
            type: uploadResult.resource_type === 'video' ? 'video' : 'image',
            uploaded_at: new Date().toISOString(),
        })
        .select()
        .single()

    if (error) throw error

    return { success: true, media }

  } catch (error: any) {
    console.error("Upload error:", error)
    return { error: error.message || "Upload failed" }
  }
}
