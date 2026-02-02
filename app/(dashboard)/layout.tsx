
"use client"

import { useState } from "react"
import Navbar from "@/components/layout/Navbar"
import Sidebar from "@/components/layout/Sidebar"
import AuthGuard from "@/components/auth/AuthGuard"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <AuthGuard>
      <div className="flex min-h-screen flex-col md:flex-row">
        <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
        <div className="flex flex-1 flex-col transition-all duration-300 ease-in-out">
            <Navbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
            <main className="flex-1 p-6 overflow-y-auto">
                {children}
            </main>
        </div>
      </div>
    </AuthGuard>
  )
}
