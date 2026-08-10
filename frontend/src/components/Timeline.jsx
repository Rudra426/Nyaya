import { Calendar, FileText, CheckCircle, Scale, Milestone } from 'lucide-react'

const ICON_MAP = {
  FILED: FileText,
  TRACK_ASSIGNED: Milestone,
  HEARING_SET: Calendar,
  STAGE_UPDATE: Scale,
  ORDER_PASSED: CheckCircle
}

export default function Timeline({ events = [] }) {
  if (!events.length) {
    return <p className="text-sm text-gray-400">No events recorded yet.</p>
  }
  return (
    <div className="flow-root mt-4">
      <ul role="list" className="-mb-8">
        {events.map((e, idx) => {
          const isLast = idx === events.length - 1
          const Icon = ICON_MAP[e.type] || Scale
          return (
            <li key={idx}>
              <div className="relative pb-8">
                {!isLast && (
                  <span
                    className="absolute left-4 top-4 -ml-px h-full w-0.5 bg-gray-200"
                    aria-hidden="true"
                  />
                )}
                <div className="relative flex space-x-3">
                  <div>
                    <span className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center ring-4 ring-white shadow-sm border border-gray-200">
                      <Icon className="h-4 w-4 text-gray-600" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                    <div>
                      <p className="text-sm text-gray-900 font-medium capitalize">
                        {e.type.replace('_', ' ').toLowerCase()}
                        {e.track_at_event ? <span className="ml-2 inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10 border border-blue-200">{e.track_at_event}</span> : null}
                      </p>
                    </div>
                    <div className="whitespace-nowrap text-right text-xs text-gray-500">
                      <time dateTime={e.date}>{new Date(e.date).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</time>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

