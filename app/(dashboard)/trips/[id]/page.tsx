
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { format } from "date-fns"
import { vi } from "date-fns/locale"

export default async function TripOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const supabase = await createClient()
  const { id } = await params
  
  const { data: trip } = await supabase
    .from("trips")
    .select("*")
    .eq("id", id)
    .single()

  if (!trip) return null

  // Fetch some stats (mock or real)
  // Real implementation would fetch counts from other tables

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="col-span-2">
            <CardHeader>
                <CardTitle>Mô tả chuyến đi</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground whitespace-pre-wrap">
                    {trip.description || "Chưa có mô tả nào."}
                </p>
            </CardContent>
        </Card>

        <Card>
             <CardHeader>
                <CardTitle>Thông tin chung</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                 <div>
                    <p className="text-sm font-medium text-muted-foreground">Tổng ngân sách</p>
                    <p className="text-2xl font-bold">
                        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(trip.total_budget)}
                    </p>
                 </div>
                 <div>
                    <p className="text-sm font-medium text-muted-foreground">Chi tiêu thực tế</p>
                    <p className="text-2xl font-bold text-blue-600">
                        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(trip.actual_cost || 0)}
                    </p>
                 </div>
            </CardContent>
        </Card>
    </div>
  )
}
