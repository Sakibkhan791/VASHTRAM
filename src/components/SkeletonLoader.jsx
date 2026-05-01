export function ProductCardSkeleton() {
  return (
    <div className="bg-white/5 rounded-lg overflow-hidden border border-gold/10 animate-pulse">
      <div className="aspect-[4/5] bg-white/10" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-white/10 rounded w-3/4" />
        <div className="h-4 bg-white/10 rounded w-1/4" />
      </div>
    </div>
  )
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  )
}

export function StatCardSkeleton() {
  return (
    <div className="bg-white/5 rounded-lg p-6 border border-gold/10 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 bg-gold/20 rounded-lg" />
        <div className="w-16 h-4 bg-white/10 rounded" />
      </div>
      <div className="h-4 bg-white/10 rounded w-24 mb-2" />
      <div className="h-8 bg-white/20 rounded w-16" />
    </div>
  )
}

export function TableRowSkeleton({ cols = 4 }) {
  return (
    <div className="flex items-center space-x-4 p-4 bg-black rounded-lg border border-gold/10 animate-pulse">
      {Array.from({ length: cols }).map((_, i) => (
        <div key={i} className="h-4 bg-white/10 rounded flex-1" />
      ))}
    </div>
  )
}

export function PageSkeleton() {
  return (
    <div className="min-h-screen bg-black pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 space-y-8">
        <div className="h-8 bg-white/10 rounded w-1/3 animate-pulse" />
        <ProductGridSkeleton />
      </div>
    </div>
  )
}
