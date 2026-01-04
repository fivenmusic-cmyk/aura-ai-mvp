"use client"

import { useState, useRef } from "react"
import { motion } from "framer-motion"
import { ScanLine, Upload } from "lucide-react"
import { cn } from "@/lib/utils"

interface ScannerUploadProps {
  onFileSelect: (file: File | null) => void
  preview?: string | null
  disabled?: boolean
  isScanning?: boolean
}

export function ScannerUpload({ onFileSelect, preview, disabled, isScanning }: ScannerUploadProps) {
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

  return (
    <div className="w-full">
      <div
        className={cn(
          "relative w-full rounded-2xl border border-neutral-300 bg-white transition-all duration-300",
          isDragging && !disabled
            ? "border-neutral-600 bg-neutral-50"
            : "hover:border-neutral-400",
          preview ? "p-6" : "p-12",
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
          <div className="relative w-full overflow-hidden rounded-xl bg-neutral-100">
            <div className="relative mx-auto max-h-64 w-full">
              <img
                src={preview}
                alt="Uploaded preview"
                className="h-full w-full object-contain"
              />
              {isScanning && (
                <>
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-b from-transparent via-neutral-600/10 to-transparent"
                    animate={{
                      y: ["-100%", "100%"],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/5">
                    <motion.div
                      className="flex flex-col items-center gap-3 text-neutral-800"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <ScanLine className="h-8 w-8" />
                      <p className="text-sm font-medium">掃描中...</p>
                    </motion.div>
                  </div>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-4 text-center">
            <div className="rounded-full bg-neutral-100 p-6">
              <Upload className="h-8 w-8 text-neutral-600" />
            </div>
            <div>
              <p className="text-lg font-medium text-neutral-800">
                拖放照片到這裡，或點擊上傳
              </p>
              <p className="mt-2 text-sm text-neutral-600">
                支援 JPG、PNG 格式
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

