"use client"

import { motion } from "framer-motion"
import { Lock, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Insight {
  label: string
  value: string
}

interface ResultPreviewProps {
  imageUrl: string
  insights: Insight[]
}

export function ResultPreview({ imageUrl, insights }: ResultPreviewProps) {
  return (
    <div className="w-full space-y-6">
      {/* Uploaded Image */}
      <div className="relative overflow-hidden rounded-2xl shadow-lg">
        <img
          src={imageUrl}
          alt="Analysis result"
          className="w-full h-auto object-cover"
        />
      </div>

      {/* Free Insights */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-gray-800">免費洞察</h3>
        <div className="flex flex-wrap gap-3">
          {insights.map((insight, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 shadow-sm border border-gray-200"
            >
              <Sparkles className="h-4 w-4 text-[#FF6B6B]" />
              <span className="text-sm font-medium text-gray-700">
                {insight.label}:
              </span>
              <span className="text-sm font-semibold text-gray-900">
                {insight.value}
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Locked Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 p-8 shadow-inner"
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="rounded-full bg-white/80 p-4 shadow-md">
              <Lock className="h-6 w-6 text-gray-400" />
            </div>
            <p className="text-sm font-medium text-gray-500">完整變美指南已鎖定</p>
          </div>
        </div>
        <div className="relative blur-sm">
          <div className="space-y-4">
            <div className="h-4 w-3/4 rounded bg-gray-300"></div>
            <div className="h-4 w-full rounded bg-gray-300"></div>
            <div className="h-4 w-5/6 rounded bg-gray-300"></div>
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="h-24 rounded-lg bg-gray-300"></div>
              <div className="h-24 rounded-lg bg-gray-300"></div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Payment Button */}
      <Button size="lg" className="w-full">
        $89 解鎖完整變美指南
      </Button>
    </div>
  )
}

