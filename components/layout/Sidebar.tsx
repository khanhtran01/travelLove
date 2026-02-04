
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Map,
  Image,
  CreditCard,
  Settings,
  PlusCircle,
  Coins,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { motion, AnimatePresence } from "framer-motion"

const sidebarItems = [
  {
    title: "Tổng quan",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Chuyến đi",
    href: "/trips",
    icon: Map,
  },
  {
    title: "Thư viện ảnh",
    href: "/media",
    icon: Image,
  },
  {
    title: "Chi tiêu",
    href: "/expenses",
    icon: CreditCard,
  },
  {
    title: "Cài đặt",
    href: "/settings",
    icon: Settings,
  },
  {
    title: "Giá vàng",
    href: "/gold",
    icon: Coins,
  },
]

export default function Sidebar({ isOpen, setIsOpen }: { isOpen: boolean, setIsOpen: (val: boolean) => void }) {
  const pathname = usePathname()

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
            onClick={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 h-screen w-64 border-r bg-card transition-transform duration-300 lg:translate-x-0 lg:static",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-full flex-col gap-2">
          {/* Logo */}
          <div className="flex h-16 items-center border-b px-6">
            <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
              <Map className="h-6 w-6 text-primary" />
              <span className="text-lg">TravelMemories</span>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 px-3 py-4">
            {sidebarItems.map((item, index) => {
              const isActive = pathname === item.href || pathname?.startsWith(item.href + "/")
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all hover:bg-accent hover:text-accent-foreground group",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90"
                      : "text-muted-foreground"
                  )}
                >
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <item.icon className="h-5 w-5" />
                  </motion.div>
                  <span>{item.title}</span>
                </Link>
              )
            })}
          </nav>

          {/* Create Trip Button */}
          <div className="border-t p-4">
            <Button asChild className="w-full" size="lg">
              <Link href="/trips/new">
                <PlusCircle className="mr-2 h-5 w-5" />
                Tạo chuyến đi mới
              </Link>
            </Button>
          </div>
        </div>
      </aside>
    </>
  )
}
