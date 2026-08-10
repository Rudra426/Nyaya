export default function Timeline({ events = [] }) {
  if (!events.length) {
    return <p className="text-sm text-gray-400">No events recorded yet.</p>
  }
  return (
    <ol className="border-l-2 border-gray-200 pl-4 space-y-3">
      {events.map((e, idx) => (
        <li key={idx} className="relative">
          <span className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-gray-900" />
          <p className="text-sm font-medium">{e.type}</p>
          <p className="text-xs text-gray-500">
            {new Date(e.date).toLocaleString()}
            {e.track_at_event ? ` · Track: ${e.track_at_event}` : ''}
          </p>
        </li>
      ))}
    </ol>
  )
}
