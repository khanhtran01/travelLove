"use client"

import { format } from "date-fns"
import { vi } from "date-fns/locale"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import Modal from "@/components/ui/modal"
import ExpenseForm, { ExpenseItem } from "./ExpenseForm"
import { Plus, Trash2, Pencil, Loader2 } from "lucide-react"

export default function ExpenseList({
  expenses,
  tripId,
}: {
  expenses: ExpenseItem[]
  tripId: string
}) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editExpense, setEditExpense] = useState<ExpenseItem | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const router = useRouter()

  const getCategoryEmoji = (category: string) => {
    const map: Record<string, string> = {
      food: "🍔",
      transport: "🚕",
      accommodation: "🏨",
      activities: "🎡",
      shopping: "🛍️",
      other: "📦",
    }
    return map[category] || "📦"
  }

  const handleDelete = async (expense: ExpenseItem) => {
    if (!confirm(`Bạn có chắc muốn xóa khoản chi "${expense.description || expense.category}"?`)) {
      return
    }

    setDeletingId(expense.id)
    try {
      const response = await fetch(`/api/expenses/${expense.id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Không thể xóa chi tiêu")
      }

      router.refresh()
    } catch (error: any) {
      alert(error.message || "Đã có lỗi xảy ra khi xóa chi tiêu")
    } finally {
      setDeletingId(null)
    }
  }

  const handleOpenEdit = (expense: ExpenseItem) => {
    setEditExpense(expense)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditExpense(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Danh sách chi tiêu</h2>
        <Button
          onClick={() => {
            setEditExpense(null)
            setIsModalOpen(true)
          }}
          size="sm"
        >
          <Plus className="mr-2 h-4 w-4" />
          Thêm chi tiêu
        </Button>
      </div>

      <div className="rounded-md border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b">
              <tr className="text-left">
                <th className="p-3 font-medium">Ngày</th>
                <th className="p-3 font-medium">Danh mục</th>
                <th className="p-3 font-medium">Mô tả</th>
                <th className="p-3 font-medium">Người trả</th>
                <th className="p-3 font-medium text-right">Số tiền</th>
                <th className="p-3 font-medium text-center w-24">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {expenses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground">
                    Chưa có chi tiêu nào
                  </td>
                </tr>
              ) : (
                expenses.map((expense) => (
                  <tr
                    key={expense.id}
                    className="border-b last:border-0 hover:bg-muted/40 transition-colors group"
                  >
                    <td className="p-3 whitespace-nowrap">
                      {format(new Date(expense.date), "dd/MM/yyyy", { locale: vi })}
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      <span className="mr-2">{getCategoryEmoji(expense.category)}</span>
                      <span className="capitalize">{expense.category}</span>
                    </td>
                    <td className="p-3 max-w-[200px] truncate">{expense.description || "—"}</td>
                    <td className="p-3 whitespace-nowrap">{expense.paid_by || "—"}</td>
                    <td className="p-3 text-right font-medium whitespace-nowrap">
                      {new Intl.NumberFormat("vi-VN", {
                        style: "currency",
                        currency: expense.currency || "VND",
                      }).format(expense.amount)}
                    </td>
                    <td className="p-3 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          onClick={() => handleOpenEdit(expense)}
                          title="Chỉnh sửa"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => handleDelete(expense)}
                          disabled={deletingId === expense.id}
                          title="Xóa"
                        >
                          {deletingId === expense.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editExpense ? "Chỉnh Sửa Chi Tiêu" : "Thêm Khoản Chi Mới"}
      >
        <ExpenseForm
          tripId={tripId}
          editExpense={editExpense}
          onSuccess={handleCloseModal}
        />
      </Modal>
    </div>
  )
}
