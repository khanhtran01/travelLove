
import TripForm from "@/components/trip/TripForm"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Tạo chuyến đi mới - Travel Memories",
  description: "Lên kế hoạch cho chuyến đi mới",
}

export default function NewTripPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/trips">
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">Tạo Chuyến Đi Mới</h1>
      </div>
      <TripForm />
    </div>
  )
}
