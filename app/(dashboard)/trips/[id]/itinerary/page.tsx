
import { createClient } from "@/lib/supabase/server"
import ItineraryTimeline from "@/components/itinerary/ItineraryTimeline"

export default async function ItineraryPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const supabase = await createClient()
  const { id } = await params
  
  const { data: items } = await supabase
    .from("itinerary_items")
    .select("*")
    .eq("trip_id", id)
    .order("day_number", { ascending: true })
    .order("time", { ascending: true })

  return (
    <div className="space-y-6">
       <ItineraryTimeline items={items || []} tripId={id} />
    </div>
  )
}
