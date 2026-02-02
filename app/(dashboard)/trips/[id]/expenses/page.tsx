
import { createClient } from "@/lib/supabase/server"
import ExpenseList from "@/components/expense/ExpenseList"
import CategoryPieChart from "@/components/expense/CategoryPieChart"

export default async function ExpensesPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const supabase = await createClient()
  const { id } = await params
  
  const { data: expenses } = await supabase
    .from("expenses")
    .select("*")
    .eq("trip_id", id)
    .order("date", { ascending: false })

  const totalExpense = (expenses || []).reduce((sum, item) => sum + item.amount, 0)

  return (
    <div className="space-y-6">
       <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-2">
             <ExpenseList expenses={expenses || []} tripId={id} />
          </div>
           <div className="space-y-6">
              <div className="bg-card rounded-lg border p-6">
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Tổng chi tiêu</h3>
                  <p className="text-3xl font-bold text-primary">
                     {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalExpense)}
                  </p>
              </div>
              <CategoryPieChart expenses={expenses || []} />
           </div>
       </div>
    </div>
  )
}
