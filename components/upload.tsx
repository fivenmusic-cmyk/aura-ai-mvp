"use client"

import { useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Upload } from "lucide-react"
import { cn } from "@/lib/utils"

interface UploadProps {
  onUpload: (file: File) => void
  isScanning?: boolean
}

export function UploadComponent({ onUpload, isScanning = false }: UploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFile = (file: File) => {
    if (file.type.startsWith("image/")) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
      onUpload(file)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  return (
    <div className="w-full">
      <div
        className={cn(
          "relative w-full rounded-2xl border-2 border-dashed transition-all duration-300",
          isDragging
            ? "border-[#FF6B6B] bg-[#FFF5F5]"
            : "border-gray-300 bg-white hover:border-gray-400",
          preview ? "p-4" : "p-12"
        )}
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleChange}
          className="hidden"
        />

        {preview ? (
          <div className="relative w-full overflow-hidden rounded-xl">
            <img
              src={preview}
              alt="Uploaded preview"
              className="w-full h-auto object-cover"
            />
            {isScanning && (
              <motion.div
                className="absolute inset-0 bg-gradient-to-b from-transparent via-[#FF6B6B]/20 to-transparent"
                animate={{
                  y: ["-100%", "100%"],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "linear",
                }}
              />
            )}
            {isScanning && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                <motion.div
                  className="flex flex-col items-center gap-2 text-white"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <motion.div
                    className="h-8 w-8 rounded-full border-2 border-white border-t-transparent"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  />
                  <p className="text-sm font-medium">掃描中...</p>
                </motion.div>
              </div>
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

