"use client"

import { Input } from "@/components/ui/input"
import { forwardRef, useState, useEffect } from "react"

interface TimeInputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

/**
 * Custom time input that uses 24-hour format (00:00 - 23:59)
 */
const TimeInput = forwardRef<HTMLInputElement, TimeInputProps>(
  ({ value, onChange, onBlur, ...props }, ref) => {
    const [timeValue, setTimeValue] = useState(() => String(value || ''))

    // Update when external value changes
    useEffect(() => {
      if (value !== undefined) {
        setTimeValue(String(value))
      }
    }, [value])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      let input = e.target.value.replace(/[^0-9:]/g, '')
      
      // Auto-format as user types
      if (input.length === 2 && !input.includes(':')) {
        input = input + ':'
      }
      
      // Limit to HH:MM format
      if (input.length > 5) {
        input = input.slice(0, 5)
      }

      setTimeValue(input)
      
      // Pass the value to the form
      if (onChange) {
        const syntheticEvent = {
          ...e,
          target: { ...e.target, value: input }
        }
        onChange(syntheticEvent as any)
      }
    }

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      // Validate and format on blur
      const match = timeValue.match(/^(\d{1,2}):?(\d{0,2})$/)
      if (match) {
        const hours = parseInt(match[1] || '0', 10)
        const minutes = parseInt(match[2] || '0', 10)
        
        if (hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
          const formatted = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`
          setTimeValue(formatted)
          
          // Update the form with formatted value
          if (onChange) {
            const syntheticEvent = {
              ...e,
              target: { ...e.target, value: formatted }
            } as any
            onChange(syntheticEvent)
          }
        }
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
        value={timeValue}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder="HH:MM (00-23)"
        maxLength={5}
      />
    )
  }
)

TimeInput.displayName = "TimeInput"

export default TimeInput
