
import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params // trip_id

  const { data, error } = await supabase
    .from("expenses")
    .select("*, itinerary_items(location_name)")
    .eq("trip_id", id)
    .order("date", { ascending: false })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params // trip_id

  try {
    const json = await request.json()
    
    const payload = {
      ...json,
      trip_id: id,
    }

    const { data, error } = await supabase
      .from("expenses")
      .insert(payload)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Update trip actual_cost (Optional: could be a trigger or computed)
    // For now simple trigger is better, but let's do it in app if needed
    // Or just re-calculate on fetch.
    // Let's assume database trigger handles trip totals or we calculate on read.

    return NextResponse.json(data)
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
