"use client"

import { GoldPrice } from "@/lib/services/gold-service"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Coins, ArrowDown, ArrowUp } from "lucide-react"

interface GoldPriceListProps {
  data: GoldPrice | null
}

const GOLD_TYPES = [
  { key: "1l", name: "SJC 1 Lượng" },
  { key: "1c", name: "SJC 1 Chỉ" },
  { key: "5c", name: "SJC 5 Chỉ" },
  { key: "nhan1c", name: "Vàng Nhẫn 1 Chỉ" },
  { key: "nutrang_9999", name: "Nữ Trang 99.99%" },
  { key: "nutrang_99", name: "Nữ Trang 99%" },
  { key: "nutrang_75", name: "Nữ Trang 75%" },
] as const

export function GoldPriceList({ data }: GoldPriceListProps) {
  if (!data) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center p-6 text-muted-foreground">
          <Coins className="h-10 w-10 mb-2 opacity-50" />
          <p>Không thể tải dữ liệu giá vàng</p>
        </CardContent>
      </Card>
    )
  }

  const formatPrice = (priceStr: string) => {
    const price = parseFloat(priceStr)
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price)
  }

  // Calculate last update time
  const lastUpdate = new Date(parseInt(data.datetime) * 1000).toLocaleString("vi-VN")

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
         <h2 className="text-xl font-bold tracking-tight">Bảng Giá Vàng SJC</h2>
         <span className="text-sm text-muted-foreground">Cập nhật: {lastUpdate}</span>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {GOLD_TYPES.map((type) => {
          const buyKey = `buy_${type.key}` as keyof GoldPrice
          const sellKey = `sell_${type.key}` as keyof GoldPrice
          
          return (
            <Card key={type.key} className="overflow-hidden">
              <CardHeader className="bg-primary/5 p-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-yellow-500" />
                  {type.name}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <span className="text-xs text-muted-foreground uppercase">Giá Mua</span>
                  <span className="font-semibold text-green-600">
                    {formatPrice(data[buyKey] || "0")}
                  </span>
                </div>
                <div className="flex flex-col text-right">
                  <span className="text-xs text-muted-foreground uppercase">Giá Bán</span>
                  <span className="font-semibold text-red-600">
                    {formatPrice(data[sellKey] || "0")}
                  </span>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
