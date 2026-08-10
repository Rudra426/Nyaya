import { useEffect, useState } from 'react'
import { CasesAPI, TracksAPI } from '../api.js'
import SLABadge from '../components/SLABadge.jsx'
import Timeline from '../components/Timeline.jsx'

export default function JudgeDashboard() {
  const [cases, setCases] = useState([])
  const [selected, setSelected] = useState(null)
  const [events, setEvents] = useState([])
  const [overrideTrack, setOverrideTrack] = useState('')

  useEffect(() => {
    CasesAPI.list().then((res) => setCases(res.data)).catch(() => {})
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

  return (
    <div className="grid grid-cols-3 gap-4">
      <div className="col-span-1 bg-white rounded-lg border p-4">
        <h2 className="font-semibold mb-3">Case Docket</h2>
        <div className="space-y-2 max-h-[70vh] overflow-y-auto">
          {cases.map((c) => (
            <button
              key={c.cnr}
              onClick={() => openCase(c)}
              className={`w-full text-left p-2 rounded-md border text-sm hover:bg-gray-50 ${
                selected?.cnr === c.cnr ? 'border-gray-900' : 'border-gray-200'
              }`}
            >
              <div className="flex justify-between items-center">
                <span className="font-medium">{c.cnr}</span>
                <SLABadge track={c.track_code} />
              </div>
              <p className="text-xs text-gray-500 truncate">{c.title}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="col-span-2 bg-white rounded-lg border p-4">
        {!selected ? (
          <p className="text-gray-400">Select a case to view timeline and take action.</p>
        ) : (
          <>
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="font-semibold text-lg">{selected.title}</h2>
                <p className="text-sm text-gray-500">{selected.cnr} · {selected.case_type} · Stage: {selected.stage}</p>
              </div>
              <SLABadge track={selected.track_code} />
            </div>

            <div className="mb-4 flex gap-2 items-center">
              <select
                value={overrideTrack}
                onChange={(e) => setOverrideTrack(e.target.value)}
                className="border rounded-md px-2 py-1 text-sm"
              >
                <option value="">Override track...</option>
                <option value="FAST">FAST</option>
                <option value="REGULAR">REGULAR</option>
                <option value="COMPLEX">COMPLEX</option>
              </select>
              <button
                onClick={handleOverride}
                className="bg-gray-900 text-white text-sm px-3 py-1.5 rounded-md hover:bg-gray-800"
              >
                Apply Override + Log
              </button>
            </div>

            <h3 className="text-sm font-semibold mb-2">Case Timeline</h3>
            <Timeline events={events} />
          </>
        )}
      </div>
    </div>
  )
}
