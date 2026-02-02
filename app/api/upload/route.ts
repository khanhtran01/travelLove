
import { v2 as cloudinary } from 'cloudinary';
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import '@/lib/cloudinary/config'; 

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const tripId = formData.get('tripId') as string;
    
    if (!file || !tripId) {
        return NextResponse.json({ error: "Missing file or tripId" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Upload to Cloudinary
    const uploadResult: any = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          folder: `trips/${tripId}`,
          resource_type: "auto", 
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      ).end(buffer);
    });

    // Save metadata to Supabase
    const { data: media, error } = await supabase
        .from('media')
        .insert({
            trip_id: tripId,
            cloudinary_public_id: uploadResult.public_id,
            url: uploadResult.secure_url,
            thumbnail_url: uploadResult.secure_url, // Use secure_url for now, or generate thumb url
            type: uploadResult.resource_type === 'video' ? 'video' : 'image',
            uploaded_at: new Date().toISOString(),
        })
        .select()
        .single();

    if (error) {
        throw error;
    }

    return NextResponse.json(media);

  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: error.message || "Upload failed" }, { status: 500 });
  }
}
