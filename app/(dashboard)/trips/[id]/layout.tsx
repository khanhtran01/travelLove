
import { createClient } from "@/lib/supabase/server"
import TripHeader from "@/components/trip/TripHeader"
import { notFound } from "next/navigation"

export default async function TripLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ id: string }>
}) {
  const supabase = await createClient()
  const { id } = await params
  
  const { data: trip } = await supabase
    .from("trips")
    .select("*")
    .eq("id", id)
    .single()

  if (!trip) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-gray-50/50 pb-10">
      <TripHeader trip={trip} />
      <div className="container mx-auto px-4 mt-6">
        {children}
      </div>
    </div>
  )
}
