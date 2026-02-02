import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DollarSign, TrendingUp, Calendar, MapPin } from "lucide-react"
import Link from "next/link"

export default async function ExpensesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  // Fetch all expenses across all trips
  const { data: expenses } = await supabase
    .from("expenses")
    .select(`
      *,
      trips (
        id,
        title,
        destination
      )
    `)
    .order("date", { ascending: false })

  // Calculate total
  const total = expenses?.reduce((sum, exp) => sum + exp.amount, 0) || 0

  // Group by category
  const byCategory: Record<string, number> = {}
  expenses?.forEach((exp: any) => {
    byCategory[exp.category] = (byCategory[exp.category] || 0) + exp.amount
  })

  const categoryLabels: Record<string, string> = {
    accommodation: '🏨 Khách sạn',
    food: '🍜 Ăn uống',
    transport: '🚗 Di chuyển',
    activities: '🎯 Hoạt động',
    shopping: '🛍️ Mua sắm',
    other: '⭐ Khác'
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Chi tiêu</h1>
        <p className="text-muted-foreground">
          Tổng hợp chi tiêu từ tất cả các chuyến đi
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
              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(total)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Số giao dịch</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{expenses?.length || 0}</div>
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
                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(amount)}
                </span>
              </div>
            ))}
            {Object.keys(byCategory).length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                Chưa có dữ liệu
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Giao dịch gần đây</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {expenses && expenses.length > 0 ? (
              expenses.slice(0, 10).map((expense: any) => (
                <Link 
                  key={expense.id}
                  href={`/trips/${expense.trip_id}/expenses`}
                  className="flex items-start justify-between hover:bg-accent p-2 rounded-md transition-colors"
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium">{expense.description}</p>
                    {expense.trips && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <MapPin className="h-3 w-3" />
                        <span>{expense.trips.title}</span>
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {new Date(expense.date).toLocaleDateString('vi-VN')}
                    </p>
                  </div>
                  <span className="text-sm font-medium">
                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(expense.amount)}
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
