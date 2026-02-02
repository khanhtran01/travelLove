
import { createClient } from "@/lib/supabase/server"
import TripCard from "@/components/trip/TripCard"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Plus } from "lucide-react"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Danh sách chuyến đi - Travel Memories",
  description: "Quản lý các chuyến đi của bạn",
}

export default async function TripsPage() {
  const supabase = await createClient()
  const { data: trips } = await supabase
    .from("trips")
    .select("*")
    .order("start_date", { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Chuyến Đi Của Tôi</h1>
        <Button asChild>
          <Link href="/trips/new">
            <Plus className="mr-2 h-4 w-4" />
            Tạo chuyến đi
          </Link>
        </Button>
      </div>

      {!trips || trips.length === 0 ? (
        <div className="flex min-h-[400px] flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center animate-in fade-in-50">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Plus className="h-6 w-6 text-primary" />
          </div>
          <h3 className="mt-4 text-lg font-semibold">Chưa có chuyến đi nào</h3>
          <p className="mb-4 mt-2 text-sm text-muted-foreground max-w-sm">
            Hãy bắt đầu lên kế hoạch cho chuyến hành trình tiếp theo của bạn cùng người ấy.
          </p>
          <Button asChild>
            <Link href="/trips/new">Tạo chuyến đi đầu tiên</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {trips.map((trip: any) => (
            <TripCard key={trip.id} trip={trip} />
          ))}
        </div>
      )}
    </div>
  )
}
