
"use client"

import { format } from "date-fns"
import { vi } from "date-fns/locale"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import Modal from "@/components/ui/modal"
import ExpenseForm from "./ExpenseForm"
import { Plus } from "lucide-react"

interface Expense {
  id: string
  category: string
  amount: number
  currency: string
  description: string | null
  date: string
  paid_by: string | null
}

export default function ExpenseList({ expenses, tripId }: { expenses: Expense[], tripId: string }) {
  const [isModalOpen, setIsModalOpen] = useState(false)

  const getCategoryEmoji = (category: string) => {
      const map: any = {
          'food': '🍔',
          'transport': '🚕',
          'accommodation': '🏨',
          'activities': '🎡',
          'shopping': '🛍️',
          'other': '📦'
      }
      return map[category] || '📦'
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
         <h2 className="text-xl font-semibold">Danh sách chi tiêu</h2>
         <Button onClick={() => setIsModalOpen(true)} size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Thêm chi tiêu
         </Button>
      </div>

      <div className="rounded-md border bg-card">
        <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b">
                <tr className="text-left">
                    <th className="p-3 font-medium">Ngày</th>
                    <th className="p-3 font-medium">Danh mục</th>
                    <th className="p-3 font-medium">Mô tả</th>
                    <th className="p-3 font-medium">Người trả</th>
                    <th className="p-3 font-medium text-right">Số tiền</th>
                </tr>
            </thead>
            <tbody>
                {expenses.length === 0 ? (
                    <tr>
                        <td colSpan={5} className="p-4 text-center text-muted-foreground">Chưa có chi tiêu nào</td>
                    </tr>
                ) : (
                    expenses.map((expense) => (
                        <tr key={expense.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                            <td className="p-3">
                                {format(new Date(expense.date), "dd/MM", { locale: vi })}
                            </td>
                            <td className="p-3">
                                <span className="mr-2">{getCategoryEmoji(expense.category)}</span>
                                <span className="capitalize">{expense.category}</span>
                            </td>
                            <td className="p-3 max-w-[200px] truncate">{expense.description}</td>
                            <td className="p-3">{expense.paid_by}</td>
                            <td className="p-3 text-right font-medium">
                                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: expense.currency }).format(expense.amount)}
                            </td>
                        </tr>
                    ))
                )}
            </tbody>
        </table>
      </div>

       <Modal 
            isOpen={isModalOpen} 
            onClose={() => setIsModalOpen(false)}
            title="Thêm Khoản Chi Mới"
        >
            <ExpenseForm 
                tripId={tripId} 
                onSuccess={() => setIsModalOpen(false)} 
            />
        </Modal>
    </div>
  )
}
