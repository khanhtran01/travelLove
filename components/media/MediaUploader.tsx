
"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Upload, X, Loader2, Image as ImageIcon } from "lucide-react"
import { useRouter } from "next/navigation"

export default function MediaUploader({ tripId, onSuccess }: { tripId: string, onSuccess?: () => void }) {
  const [isUploading, setIsUploading] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleClear = () => {
    setSelectedFile(null)
    setPreview(null)
    if (fileInputRef.current) {
        fileInputRef.current.value = ""
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) return

    setIsUploading(true)
    const formData = new FormData()
    formData.append("file", selectedFile)
    formData.append("tripId", tripId)

    try {
      // Import dynamically to avoid server-only module errors in client component if strict
      // Actually standard import works if the action is 'use server'
      const { uploadMedia } = await import("@/app/actions/upload")
      
      const result = await uploadMedia(formData)

      if (result.error) {
        throw new Error(result.error)
      }

      handleClear()
      router.refresh()
      if (onSuccess) onSuccess()
    } catch (error: any) {
      console.error(error)
      alert(`Đã có lỗi xảy ra: ${error.message}`)
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="w-full">
        {!preview ? (
            <div 
                className="border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center text-muted-foreground hover:bg-muted/50 transition-colors cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
            >
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*,video/*" 
                    onChange={handleFileChange}
                />
                <Upload className="h-10 w-10 mb-2" />
                <p>Nhấn để chọn ảnh hoặc video</p>
                <p className="text-xs mt-1">Hỗ trợ JPG, PNG, MP4</p>
            </div>
        ) : (
            <div className="space-y-4">
                <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-black/10 border">
                    {selectedFile?.type.startsWith('video') ? (
                        <video src={preview} className="h-full w-full object-contain" controls />
                    ) : (
                        <img src={preview} alt="Preview" className="h-full w-full object-contain" />
                    )}
                    <Button 
                        variant="destructive" 
                        size="icon" 
                        className="absolute top-2 right-2 rounded-full"
                        onClick={handleClear}
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>
                <Button className="w-full" onClick={handleUpload} disabled={isUploading}>
                    {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                    Tải lên
                </Button>
            </div>
        )}
    </div>
  )
}
