const COLORS = {
  FAST: 'bg-green-100 text-green-800 border-green-300',
  REGULAR: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  COMPLEX: 'bg-red-100 text-red-800 border-red-300',
}

export default function SLABadge({ track }) {
  if (!track) {
    return (
      <span className="text-xs px-2 py-0.5 rounded-full border bg-gray-100 text-gray-500 border-gray-300">
        Unclassified
      </span>
    )
  }
  const style = COLORS[track] || 'bg-gray-100 text-gray-700 border-gray-300'
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${style}`}>
      {track}
    </span>
  )
}
