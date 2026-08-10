import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function CalendarView({ hearings, cases, onReschedule }) {
  const [weekOffset, setWeekOffset] = useState(0)

  // Generate 7 days starting from (today + weekOffset * 7)
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + (weekOffset * 7) + i)
    return d.toISOString().split('T')[0]
  })

  // Group hearings by date (YYYY-MM-DD)
  const hearingsByDate = hearings.reduce((acc, h) => {
    const dateStr = h.date.split('T')[0]
    if (!acc[dateStr]) acc[dateStr] = []
    acc[dateStr].push(h)
    return acc
  }, {})

  const handleDragStart = (e, hearingId) => {
    e.dataTransfer.setData('hearingId', hearingId)
  }

  const handleDragOver = (e) => {
    e.preventDefault() // Required to allow dropping
  }

  const handleDrop = (e, dateStr) => {
    e.preventDefault()
    const hearingId = e.dataTransfer.getData('hearingId')
    if (hearingId) {
      onReschedule(hearingId, dateStr)
    }
  }

  const todayStr = new Date().toISOString().split('T')[0]

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-slate-700">
          {new Date(days[0]).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })} 
          {' '}—{' '} 
          {new Date(days[6]).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
        </h3>
        <div className="flex gap-2">
          <button 
            onClick={() => setWeekOffset(w => w - 1)}
            className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors shadow-sm"
          >
            <ChevronLeft size={18} />
          </button>
          <button 
            onClick={() => setWeekOffset(0)}
            className="px-4 py-1.5 text-sm font-medium rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors shadow-sm"
          >
            Today
          </button>
          <button 
            onClick={() => setWeekOffset(w => w + 1)}
            className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors shadow-sm"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-4">
        {days.map(dateStr => {
          const dayHearings = hearingsByDate[dateStr] || []
          const dateObj = new Date(dateStr)
          const isToday = dateStr === todayStr

          return (
            <div 
              key={dateStr}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, dateStr)}
              className={`min-h-[250px] border rounded-lg p-2 ${isToday ? 'bg-blue-50 border-blue-200 shadow-inner' : 'bg-slate-50'}`}
            >
              <h3 className={`text-center font-medium text-sm mb-2 pb-2 border-b ${isToday ? 'border-blue-200 text-blue-900' : 'border-slate-200 text-slate-700'}`}>
                {dateObj.toLocaleDateString(undefined, { weekday: 'short' })}<br/>
                <span className={`text-xs ${isToday ? 'text-blue-600 font-bold' : 'text-slate-500'}`}>{dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
              </h3>
              
              <div className="space-y-2">
                {dayHearings.map(h => {
                  const c = cases.find(c => c.cnr === h.case_id)
                  // Color code by track
                  let trackColor = 'border-slate-300'
                  if (c?.track_code === 'FAST') trackColor = 'border-red-400 border-l-4'
                  if (c?.track_code === 'REGULAR') trackColor = 'border-green-400 border-l-4'
                  if (c?.track_code === 'COMPLEX') trackColor = 'border-purple-400 border-l-4'

                  return (
                    <div
                      key={h.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, h.id)}
                      className={`p-2 bg-white shadow-sm rounded text-xs cursor-move hover:shadow-md transition-shadow ${trackColor}`}
                    >
                      <div className="font-bold text-slate-700">{h.slot}</div>
                      <div className="text-slate-900 font-medium truncate" title={c?.title}>{c?.title || h.case_id}</div>
                      <div className="text-slate-500 truncate">{h.case_id}</div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
