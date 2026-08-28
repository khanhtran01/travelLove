"use client"

import { forwardRef } from "react"
import { cn } from "@/lib/utils"

export interface DateInputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

/**
 * Standard date picker input with native browser calendar picker
 * Uses ISO YYYY-MM-DD format for reliable form validation and database storage
 */
const DateInput = forwardRef<HTMLInputElement, DateInputProps>(
  ({ className, ...props }, ref) => {
    return (
      <input
        type="date"
        className={cn(
          "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer [color-scheme:light] dark:[color-scheme:dark]",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)

DateInput.displayName = "DateInput"

export default DateInput
