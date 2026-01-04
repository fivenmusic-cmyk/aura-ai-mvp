"use client"

import { useState, useRef } from "react"
import { motion } from "framer-motion"
import { Upload, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface ImageUploadProps {
  onFileSelect: (file: File | null) => void
  preview?: string | null
  disabled?: boolean
}

export function ImageUpload({ onFileSelect, preview, disabled }: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFile = (file: File) => {
    if (file.type.startsWith("image/")) {
      onFileSelect(file)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    if (disabled) return
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation()
    onFileSelect(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  return (
    <div className="w-full">
      <div
        className={cn(
          "relative w-full rounded-2xl border-2 border-dashed transition-all duration-300",
          isDragging && !disabled
            ? "border-[#FF6B6B] bg-[#FFF5F5]"
            : "border-gray-300 bg-white hover:border-gray-400",
          preview ? "p-4" : "p-8",
          disabled && "opacity-50 cursor-not-allowed"
        )}
        onDragOver={(e) => {
          e.preventDefault()
          if (!disabled) setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => !disabled && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleChange}
          disabled={disabled}
          className="hidden"
        />

        {preview ? (
          <div className="relative w-full">
            <div className="relative mx-auto max-h-64 w-full overflow-hidden rounded-xl bg-gray-100">
              <img
                src={preview}
                alt="Uploaded preview"
                className="h-full w-full object-contain"
              />
            </div>
            {!disabled && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-2 top-2 h-8 w-8 rounded-full p-0"
                onClick={handleRemove}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-4 text-center">
            <div className="rounded-full bg-gray-100 p-6">
              <Upload className="h-8 w-8 text-gray-400" />
            </div>
            <div>
              <p className="text-lg font-medium text-gray-700">
                拖放照片到這裡，或點擊上傳
              </p>
              <p className="mt-2 text-sm text-gray-500">
                支援 JPG、PNG 格式
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

