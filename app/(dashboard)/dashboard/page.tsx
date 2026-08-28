import { getCurrentUser } from "@/lib/auth/session"
import { redirect } from "next/navigation"
import { Metadata } from "next"
import { db } from "@/lib/db"
import { trips, media, expenses } from "@/lib/db/schema"
import { eq, desc, gte, sql, inArray } from "drizzle-orm"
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
  const user = await getCurrentUser()
  if (!user) {
    redirect("/login")
  }

  // 1. Fetch user trips
  const userTrips = await db
    .select()
    .from(trips)
    .where(eq(trips.user_id, user.id))
    .orderBy(desc(trips.start_date))

  const tripsCount = userTrips.length
  const tripIds = userTrips.map((t) => t.id)

  // 2. Fetch media count (safe check if user has trips)
  let mediaCount = 0
  if (tripIds.length > 0) {
    const [mediaResult] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(media)
      .where(inArray(media.trip_id, tripIds))
    mediaCount = mediaResult?.count || 0
  }

  // 3. Fetch expenses
  let userExpenses: { amount: string; date: string }[] = []
  if (tripIds.length > 0) {
    userExpenses = await db
      .select({
        amount: expenses.amount,
        date: expenses.date,
      })
      .from(expenses)
      .where(inArray(expenses.trip_id, tripIds))
  }

  const totalExpense = userExpenses.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  )

  // 4. Recent & Upcoming trips
  const today = new Date().toISOString().split("T")[0]
  const recentTrips = userTrips.slice(0, 5)
  const upcomingTrips = userTrips
    .filter((t) => t.start_date >= today)
    .sort((a, b) => a.start_date.localeCompare(b.start_date))
    .slice(0, 5)

  // 5. Chart Data (Monthly spending aggregation)
  const chartDataMap: Record<string, number> = {}
  userExpenses.forEach((item) => {
    if (item.date) {
      const month = item.date.slice(0, 7) // YYYY-MM
      chartDataMap[month] = (chartDataMap[month] || 0) + Number(item.amount || 0)
    }
  })

  const chartData = Object.entries(chartDataMap)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, amount]) => ({ month, amount }))

  return (
    <div className="space-y-8">
      <FadeIn>
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">
            Xin chào, {user.full_name || user.email?.split("@")[0]} 👋
          </h2>
        </div>
      </FadeIn>

      <FadeIn delay={0.1}>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Tổng số chuyến đi"
            value={tripsCount}
            icon={Map}
          />
          <StatsCard
            title="Tổng chi phí"
            value={new Intl.NumberFormat("vi-VN", {
              style: "currency",
              currency: "VND",
              maximumFractionDigits: 0,
            }).format(totalExpense)}
            icon={DollarSign}
          />
          <StatsCard
            title="Thư viện ảnh"
            value={mediaCount}
            icon={ImageIcon}
          />
          <StatsCard
            title="Sắp tới"
            value={upcomingTrips.length}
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
            trips={upcomingTrips.map((t) => ({
              ...t,
              total_budget: Number(t.total_budget || 0),
            }))}
            emptyMessage="Không có chuyến đi nào sắp tới."
          />
          <TripListCompact
            title="Gần đây"
            trips={recentTrips.map((t) => ({
              ...t,
              total_budget: Number(t.total_budget || 0),
            }))}
            emptyMessage="Bạn chưa có chuyến đi nào."
          />
        </div>
      </FadeIn>
    </div>
  )
}
