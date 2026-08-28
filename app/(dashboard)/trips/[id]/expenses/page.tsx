import { getCurrentUser } from "@/lib/auth/session"
import { redirect, notFound } from "next/navigation"
import { db } from "@/lib/db"
import { expenses, trips } from "@/lib/db/schema"
import { eq, and, desc } from "drizzle-orm"
import ExpenseList from "@/components/expense/ExpenseList"
import CategoryPieChart from "@/components/expense/CategoryPieChart"

export default async function ExpensesPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await getCurrentUser()
  if (!user) {
    redirect("/login")
  }

  const { id } = await params

  // Verify trip belongs to user
  const [trip] = await db
    .select({ id: trips.id })
    .from(trips)
    .where(and(eq(trips.id, id), eq(trips.user_id, user.id)))
    .limit(1)

  if (!trip) {
    notFound()
  }

  const tripExpenses = await db
    .select()
    .from(expenses)
    .where(eq(expenses.trip_id, id))
    .orderBy(desc(expenses.date))

  const totalExpense = tripExpenses.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  )

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2">
          <ExpenseList
            expenses={tripExpenses.map((e) => ({
              ...e,
              amount: Number(e.amount || 0),
            }))}
            tripId={id}
          />
        </div>
        <div className="space-y-6">
          <div className="bg-card rounded-lg border p-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">
              Tổng chi tiêu
            </h3>
            <p className="text-3xl font-bold text-primary">
              {new Intl.NumberFormat("vi-VN", {
                style: "currency",
                currency: "VND",
              }).format(totalExpense)}
            </p>
          </div>
          <CategoryPieChart
            expenses={tripExpenses.map((e) => ({
              ...e,
              amount: Number(e.amount || 0),
            }))}
          />
        </div>
      </div>
    </div>
  )
}
