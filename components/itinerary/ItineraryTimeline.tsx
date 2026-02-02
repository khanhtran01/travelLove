
"use client"

import { useState } from "react"
import ItineraryItemCard from "./ItineraryItemCard"
import ItineraryForm from "./ItineraryForm"
import Modal from "@/components/ui/modal"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

interface ItineraryItem {
  id: string
  day_number: number
  time: string | null
  location_name: string
  activity_type: string
  notes: string | null
  estimated_cost: number
  order_index: number
}

export default function ItineraryTimeline({ 
    items, 
    tripId 
}: { 
    items: ItineraryItem[], 
    tripId: string 
}) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedDay, setSelectedDay] = useState(1)
  const [editItem, setEditItem] = useState<ItineraryItem | null>(null)

  // Group items by day
  const itemsByDay: Record<number, ItineraryItem[]> = {}
  items.forEach(item => {
    if (!itemsByDay[item.day_number]) {
        itemsByDay[item.day_number] = []
    }
    itemsByDay[item.day_number].push(item)
  })

  // Get list of days
  const days = Object.keys(itemsByDay).map(Number).sort((a, b) => a - b)
  if (days.length === 0) days.push(1)

  const handleDayClick = (day: number) => {
    setSelectedDay(day)
    const element = document.getElementById(`day-${day}`)
    if (element) {
        element.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const handleEdit : any = (item: ItineraryItem) => {
    setEditItem(item)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditItem(null)
  }

  return (
    <div className="flex flex-col md:flex-row gap-6">
        {/* Navigation Sidebar */}
        <div className="md:w-48 flex-none space-y-2 sticky top-24 h-fit">
            <h3 className="font-semibold text-lg mb-4">Ngày</h3>
            {days.map(day => (
                <Button 
                    key={day} 
                    variant={selectedDay === day ? "default" : "outline"}
                    className="w-full justify-start"
                    onClick={() => handleDayClick(day)}
                >
                    Ngày {day}
                </Button>
            ))}
            <Button 
                variant="outline" 
                className="w-full justify-start mt-4 border-dashed"
                onClick={() => {
                  setEditItem(null)
                  setIsModalOpen(true)
                }}
            >
                <Plus className="mr-2 h-4 w-4" />
                Thêm hoạt động
            </Button>
        </div>

        {/* Timeline Content */}
        <div className="flex-1 space-y-8">
            {days.map(day => (
                <div key={day} id={`day-${day}`} className="scroll-mt-24">
                     <div className="flex items-center justify-between mb-4">
                        <h2 className="text-2xl font-bold">Ngày {day}</h2>
                        <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => {
                                setSelectedDay(day)
                                setEditItem(null)
                                setIsModalOpen(true)
                            }}
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            Thêm vào ngày {day}
                        </Button>
                     </div>
                     <div className="space-y-4 relative border-l-2 border-muted pl-4 ml-3">
                        {(itemsByDay[day] || []).length > 0 ? (
                            (itemsByDay[day] || []).map(item => (
                                <ItineraryItemCard 
                                  key={item.id} 
                                  item={item} 
                                  onEdit={handleEdit}
                                />
                            ))
                        ) : (
                            <div className="text-muted-foreground text-sm italic py-4">
                                Chưa có hoạt động nào cho ngày này.
                            </div>
                        )}
                     </div>
                </div>
            ))}
        </div>

        <Modal 
            isOpen={isModalOpen} 
            onClose={handleCloseModal}
            title={editItem ? "Chỉnh Sửa Hoạt Động" : "Thêm Hoạt Động Mới"}
        >
            <ItineraryForm 
                tripId={tripId} 
                dayNumber={selectedDay}
                editItem={editItem}
                onSuccess={handleCloseModal} 
            />
        </Modal>
    </div>
  )
}
