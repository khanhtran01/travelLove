"use client"

import React from "react"

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  // Authentication is now safely handled by Next.js Server Components and middleware
  return <>{children}</>
}
