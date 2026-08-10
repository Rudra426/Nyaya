import { useEffect, useState } from 'react'
import { CasesAPI, TracksAPI, ScheduleAPI } from '../api.js'
import SLABadge from '../components/SLABadge.jsx'
import Timeline from '../components/Timeline.jsx'
import CalendarView from '../components/CalendarView.jsx'

export default function JudgeDashboard() {
  const [cases, setCases] = useState([])
  const [hearings, setHearings] = useState([])
  const [selected, setSelected] = useState(null)
  const [events, setEvents] = useState([])
  const [overrideTrack, setOverrideTrack] = useState('')
  const [viewMode, setViewMode] = useState('list') // 'list' | 'calendar'
  const [alertMsg, setAlertMsg] = useState('')

  useEffect(() => {
    CasesAPI.list().then((res) => setCases(res.data)).catch(() => {})
    ScheduleAPI.hearings().then((res) => setHearings(res.data)).catch(() => {})
  }, [])

  const openCase = async (c) => {
    setSelected(c)
    const res = await CasesAPI.events(c.cnr)
    setEvents(res.data)
  }

  const handleOverride = async () => {
    if (!selected || !overrideTrack) return
    await TracksAPI.override(selected.cnr, overrideTrack, 'judge_demo')
    const res = await CasesAPI.list()
    setCases(res.data)
    setOverrideTrack('')
    alert(`Track overridden to ${overrideTrack} (logged to audit trail)`)
  }

  const handleReschedule = async (hearingId, newDate) => {
    try {
      const res = await ScheduleAPI.rescheduleHearing(hearingId, newDate)
      if (res.data.sla_breached) {
        setAlertMsg(`⚠️ Warning: Rescheduling to ${newDate} breaches the SLA limit of ${res.data.sla_days} days!`)
      } else {
        setAlertMsg(`✅ Successfully rescheduled to ${newDate}`)
      }
      setTimeout(() => setAlertMsg(''), 6000)
      
      const hRes = await ScheduleAPI.hearings()
      setHearings(hRes.data)
    } catch (e) {
      alert("Failed to reschedule hearing.")
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold">Judge Dashboard</h1>
        <div className="flex gap-1 bg-gray-200 p-1 rounded-lg">
          <button 
            onClick={() => setViewMode('list')} 
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${viewMode === 'list' ? 'bg-white shadow text-gray-900' : 'text-gray-600 hover:text-gray-900'}`}
          >
            List View
          </button>
          <button 
            onClick={() => setViewMode('calendar')} 
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${viewMode === 'calendar' ? 'bg-white shadow text-gray-900' : 'text-gray-600 hover:text-gray-900'}`}
          >
            Calendar View
          </button>
        </div>
      </div>

      {alertMsg && (
        <div className={`mb-4 p-4 rounded-md text-sm font-medium border ${alertMsg.includes('Warning') ? 'bg-red-50 text-red-800 border-red-200' : 'bg-green-50 text-green-800 border-green-200'}`}>
          {alertMsg}
        </div>
      )}

      {viewMode === 'list' ? (
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-1 bg-white rounded-lg border p-4">
            <h2 className="font-semibold mb-3">Case Docket</h2>
            <div className="space-y-2 max-h-[70vh] overflow-y-auto pr-1">
              {cases.map((c) => (
                <button
                  key={c.cnr}
                  onClick={() => openCase(c)}
                  className={`w-full text-left p-3 rounded-lg border transition-all ${
                    selected?.cnr === c.cnr ? 'border-gray-900 shadow-sm' : 'border-gray-200 hover:border-gray-400'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-semibold text-gray-900">{c.cnr}</span>
                    <SLABadge track={c.track_code} />
                  </div>
                  <p className="text-xs text-gray-500 truncate">{c.title}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="col-span-2 bg-white rounded-lg border p-6">
            {!selected ? (
              <div className="h-full flex items-center justify-center text-gray-400">
                Select a case from the docket to view details.
              </div>
            ) : (
              <>
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="font-bold text-xl mb-1 text-gray-900">{selected.title}</h2>
                    <p className="text-sm text-gray-500 font-medium">{selected.cnr} · {selected.case_type} · Stage: {selected.stage}</p>
                  </div>
                  <SLABadge track={selected.track_code} />
                </div>

                <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200 flex gap-3 items-center">
                  <span className="text-sm font-medium text-gray-700">Manual Track Override:</span>
                  <select
                    value={overrideTrack}
                    onChange={(e) => setOverrideTrack(e.target.value)}
                    className="border-gray-300 rounded-md px-3 py-1.5 text-sm flex-1 shadow-sm focus:border-gray-900 focus:ring-gray-900"
                  >
                    <option value="">Select new track...</option>
                    <option value="FAST">FAST</option>
                    <option value="REGULAR">REGULAR</option>
                    <option value="COMPLEX">COMPLEX</option>
                  </select>
                  <button
                    onClick={handleOverride}
                    className="bg-gray-900 text-white text-sm font-medium px-4 py-1.5 rounded-md hover:bg-gray-800 transition-colors shadow-sm"
                  >
                    Apply & Log
                  </button>
                </div>

                <h3 className="text-md font-bold mb-4 text-gray-900 border-b pb-2">Case Timeline</h3>
                <div className="pl-2">
                  <Timeline events={events} />
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-lg border p-6">
          <div className="flex justify-between items-end mb-6">
            <div>
              <h2 className="font-bold text-lg text-gray-900">Weekly Docket Calendar</h2>
              <p className="text-sm text-gray-500 mt-1">Drag and drop cases to reschedule them. SLAs will be automatically verified.</p>
            </div>
          </div>
          <CalendarView hearings={hearings} cases={cases} onReschedule={handleReschedule} />
        </div>
      )}
    </div>
  )
}

