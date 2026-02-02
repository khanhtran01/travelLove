"use client"

import { Input } from "@/components/ui/input"
import { forwardRef, useState, useEffect } from "react"

interface DateInputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

/**
 * Custom date input that displays dd/mm/yyyy format
 * Internally stores as yyyy-mm-dd for compatibility
 */
const DateInput = forwardRef<HTMLInputElement, DateInputProps>(
  ({ value, onChange, onBlur, ...props }, ref) => {
    // Convert yyyy-mm-dd to dd/mm/yyyy for display
    const formatToDisplay = (isoDate: string) => {
      if (!isoDate) return ''
      const [year, month, day] = isoDate.split('-')
      if (!year || !month || !day) return isoDate
      return `${day}/${month}/${year}`
    }

    // Convert dd/mm/yyyy to yyyy-mm-dd for storage
    const formatToISO = (displayDate: string) => {
      if (!displayDate) return ''
      const parts = displayDate.split('/')
      if (parts.length !== 3) return displayDate
      const [day, month, year] = parts
      if (!day || !month || !year) return displayDate
      return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
    }

    const [displayValue, setDisplayValue] = useState(() => 
      value ? formatToDisplay(String(value)) : ''
    )

    // Update display when external value changes
    useEffect(() => {
      if (value) {
        setDisplayValue(formatToDisplay(String(value)))
      }
    }, [value])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const input = e.target.value
      setDisplayValue(input)

      // Try to parse and convert to ISO format for the form
      const isoDate = formatToISO(input)
      if (onChange) {
        // Create a synthetic event with the ISO date
        const syntheticEvent = {
          ...e,
          target: { ...e.target, value: isoDate }
        }
        onChange(syntheticEvent as any)
      }
    }

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      // Validate and reformat on blur
      const isoDate = formatToISO(displayValue)
      if (isoDate && isoDate.match(/^\d{4}-\d{2}-\d{2}$/)) {
        setDisplayValue(formatToDisplay(isoDate))
      }
      if (onBlur) {
        onBlur(e)
      }
    }

    return (
      <Input
        {...props}
        ref={ref}
        type="text"
        value={displayValue}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder="dd/mm/yyyy"
        maxLength={10}
      />
    )
  }
)

DateInput.displayName = "DateInput"

export default DateInput
