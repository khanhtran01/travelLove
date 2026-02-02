
import { createClient } from "@/lib/supabase/server"
import { Metadata } from "next"
import StatsCard from "@/components/dashboard/StatsCard"
import TripListCompact from "@/components/dashboard/TripListCompact"
import SpendingChart from "@/components/dashboard/SpendingChart"
import FadeIn from "@/components/animations/FadeIn"
import { Map, DollarSign, Image as ImageIcon, Calendar } from "lucide-react"

export const metadata: Metadata = {
  title: "Dashboard - Travel Memories",
  description: "Tổng quan các chuyến đi của bạn",
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  // Fetch Stats
  const { count: tripsCount } = await supabase.from("trips").select("*", { count: 'exact', head: true }).eq('user_id', user.id)
  const { count: mediaCount } = await supabase.from("media").select("*", { count: 'exact', head: true }).in('trip_id', (
      await supabase.from("trips").select("id").eq('user_id', user.id)
  ).data?.map(t => t.id) || [])
  
  // Expenses sum
  const { data: expenses } = await supabase.from("expenses").select("amount, date").in('trip_id', (
      await supabase.from("trips").select("id").eq('user_id', user.id)
  ).data?.map(t => t.id) || [])
  
  const totalExpense = expenses?.reduce((sum, item) => sum + item.amount, 0) || 0

  // Recent trips
  const { data: recentTrips } = await supabase
    .from("trips")
    .select("*")
    .eq('user_id', user.id)
    .order("start_date", { ascending: false })
    .limit(5)

  // Upcoming trips
  const today = new Date().toISOString().split('T')[0]
  const { data: upcomingTrips } = await supabase
    .from("trips")
    .select("*")
    .eq('user_id', user.id)
    .gte("start_date", today)
    .order("start_date", { ascending: true })
    .limit(5)

  // Chart Data (Simple aggregation by month)
  const chartDataMap: Record<string, number> = {}
  expenses?.forEach(item => {
      const month = item.date.slice(0, 7) // YYYY-MM
      chartDataMap[month] = (chartDataMap[month] || 0) + item.amount
  })
  
  const chartData = Object.entries(chartDataMap)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([month, amount]) => ({ month, amount }))

  return (
    <div className="space-y-8">
      <FadeIn>
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">
            Xin chào, {user.user_metadata.full_name || user.email?.split('@')[0]} 👋
          </h2>
        </div>
      </FadeIn>

      <FadeIn delay={0.1}>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatsCard 
              title="Tổng số chuyến đi" 
              value={tripsCount || 0} 
              icon={Map} 
          />
          <StatsCard 
              title="Tổng chi phí" 
              value={new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(totalExpense)} 
              icon={DollarSign} 
          />
          <StatsCard 
              title="Thư viện ảnh" 
              value={mediaCount || 0} 
              icon={ImageIcon} 
          />
          <StatsCard 
              title="Sắp tới" 
              value={upcomingTrips?.length || 0} 
              icon={Calendar} 
              description="chuyến đi đã lên lịch"
          />
        </div>
      </FadeIn>

      <FadeIn delay={0.2}>
        <div className="grid gap-4 lg:grid-cols-1">
          <SpendingChart data={chartData} />
        </div>
      </FadeIn>

      <FadeIn delay={0.3}>
        <div className="grid gap-4 md:grid-cols-2">
            <TripListCompact 
                  title="Chuyến đi sắp tới" 
                  trips={upcomingTrips || []} 
                  emptyMessage="Không có chuyến đi nào sắp tới." 
              />
              <TripListCompact 
                  title="Gần đây" 
                  trips={recentTrips || []} 
                  emptyMessage="Bạn chưa có chuyến đi nào." 
              />
        </div>
      </FadeIn>
    </div>
  )
}
