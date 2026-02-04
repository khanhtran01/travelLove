
import { Metadata } from "next"
import { getGoldPrices } from "@/lib/services/gold-service"
import { GoldPriceList } from "@/components/gold/GoldPriceList"
import { Separator } from "@/components/ui/separator"

export const metadata: Metadata = {
  title: "Giá Vàng | TravelMemories",
  description: "Cập nhật giá vàng SJC mới nhất",
}

export default async function GoldPage() {
  const goldPrices = await getGoldPrices()

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Giá Vàng</h2>
      </div>
      <Separator />
      <GoldPriceList data={goldPrices} />
    </div>
  )
}
