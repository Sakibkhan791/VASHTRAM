import { motion } from 'framer-motion'

export function SkeletonCard() {
  return (
    <div className="bg-[#1A1A1A] rounded-2xl p-6 border border-gold/10">
      <div className="flex items-start justify-between">
        <div className="space-y-3">
          <div className="w-24 h-4 bg-white/10 rounded animate-pulse" />
          <div className="w-32 h-8 bg-white/10 rounded animate-pulse" />
          <div className="w-20 h-4 bg-white/10 rounded animate-pulse" />
        </div>
        <div className="w-14 h-14 bg-white/10 rounded-xl animate-pulse" />
      </div>
    </div>
  )
}

export function SkeletonTable({ rows = 5 }) {
  return (
    <div className="space-y-4">
      {[...Array(rows)].map((_, i) => (
        <div key={i} className="flex items-center space-x-4 p-4 bg-[#1A1A1A] rounded-xl border border-gold/10">
          <div className="w-12 h-12 bg-white/10 rounded-lg animate-pulse" />
          <div className="flex-1 space-y-2">
            <div className="w-48 h-4 bg-white/10 rounded animate-pulse" />
            <div className="w-32 h-3 bg-white/10 rounded animate-pulse" />
          </div>
          <div className="w-24 h-8 bg-white/10 rounded animate-pulse" />
        </div>
      ))}
    </div>
  )
}

export function SkeletonGrid({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {[...Array(count)].map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  )
}
