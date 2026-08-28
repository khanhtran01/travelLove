import { getCurrentUser } from "@/lib/auth/session"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { expenses, trips } from "@/lib/db/schema"
import { eq, desc } from "drizzle-orm"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DollarSign, TrendingUp, MapPin } from "lucide-react"
import Link from "next/link"

export default async function ExpensesPage() {
  const user = await getCurrentUser()
  if (!user) {
    redirect("/login")
  }

  // Fetch all expenses across user's trips
  const allExpenses = await db
    .select({
      id: expenses.id,
      trip_id: expenses.trip_id,
      category: expenses.category,
      amount: expenses.amount,
      currency: expenses.currency,
      description: expenses.description,
      date: expenses.date,
      paid_by: expenses.paid_by,
      receipt_image_url: expenses.receipt_image_url,
      created_at: expenses.created_at,
      trip_title: trips.title,
      trip_destination: trips.destination,
    })
    .from(expenses)
    .innerJoin(trips, eq(expenses.trip_id, trips.id))
    .where(eq(trips.user_id, user.id))
    .orderBy(desc(expenses.date))

  // Calculate total
  const total = allExpenses.reduce((sum, exp) => sum + Number(exp.amount || 0), 0)

  // Group by category
  const byCategory: Record<string, number> = {}
  allExpenses.forEach((exp) => {
    byCategory[exp.category] = (byCategory[exp.category] || 0) + Number(exp.amount || 0)
  })

  const categoryLabels: Record<string, string> = {
    accommodation: "🏨 Khách sạn",
    food: "🍜 Ăn uống",
    transport: "🚗 Di chuyển",
    activities: "🎯 Hoạt động",
    shopping: "🛍️ Mua sắm",
    other: "⭐ Khác",
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Chi tiêu</h1>
        <p className="text-muted-foreground">
          Tổng hợp chi tiêu từ tất cả các chuyến đi của bạn
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tổng chi tiêu</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Intl.NumberFormat("vi-VN", {
                style: "currency",
                currency: "VND",
                maximumFractionDigits: 0,
              }).format(total)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Số giao dịch</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{allExpenses.length}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Theo danh mục</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {Object.entries(byCategory).map(([category, amount]) => (
              <div key={category} className="flex items-center justify-between">
                <span className="text-sm">{categoryLabels[category] || category}</span>
                <span className="text-sm font-medium">
                  {new Intl.NumberFormat("vi-VN", {
                    style: "currency",
                    currency: "VND",
                    maximumFractionDigits: 0,
                  }).format(amount)}
                </span>
              </div>
            ))}
            {Object.keys(byCategory).length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                Chưa có dữ liệu chi tiêu
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Giao dịch gần đây</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {allExpenses.length > 0 ? (
              allExpenses.slice(0, 10).map((expense) => (
                <Link
                  key={expense.id}
                  href={`/trips/${expense.trip_id}/expenses`}
                  className="flex items-start justify-between hover:bg-accent p-2 rounded-md transition-colors"
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium">{expense.description || "Chi tiêu"}</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                      <MapPin className="h-3 w-3" />
                      <span>{expense.trip_title}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {new Date(expense.date).toLocaleDateString("vi-VN")}
                    </p>
                  </div>
                  <span className="text-sm font-medium">
                    {new Intl.NumberFormat("vi-VN", {
                      style: "currency",
                      currency: "VND",
                      maximumFractionDigits: 0,
                    }).format(Number(expense.amount || 0))}
                  </span>
                </Link>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                Chưa có giao dịch nào
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
