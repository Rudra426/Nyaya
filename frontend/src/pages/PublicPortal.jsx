import { useState } from 'react'
import { CasesAPI } from '../api.js'
import SLABadge from '../components/SLABadge.jsx'
import Timeline from '../components/Timeline.jsx'

export default function PublicPortal() {
  const [cnr, setCnr] = useState('')
  const [caseData, setCaseData] = useState(null)
  const [events, setEvents] = useState([])
  const [error, setError] = useState('')

  const handleSearch = async (e) => {
    e.preventDefault()
    setError('')
    setCaseData(null)
    try {
      const res = await CasesAPI.get(cnr.trim())
      setCaseData(res.data)
      const evRes = await CasesAPI.events(cnr.trim())
      setEvents(evRes.data)
    } catch {
      setError('No case found with this CNR number.')
    }
  }

  return (
    <div className="max-w-xl mx-auto">
      <div className="bg-white rounded-lg border p-6">
        <h2 className="font-semibold text-lg mb-1">Check Case Status</h2>
        <p className="text-sm text-gray-500 mb-4">Enter your CNR (Case Number Register) to view status.</p>
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            value={cnr} onChange={(e) => setCnr(e.target.value)}
            placeholder="e.g. DCM/2026/1001"
            className="flex-1 border rounded-md px-3 py-2 text-sm"
          />
          <button className="bg-gray-900 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-800">
            Search
          </button>
        </form>

        {error && <p className="text-sm text-red-600 mt-3">{error}</p>}

        {caseData && (
          <div className="mt-5 border-t pt-4">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="font-medium">{caseData.title}</h3>
                <p className="text-xs text-gray-500">{caseData.cnr} · Stage: {caseData.stage}</p>
              </div>
              <SLABadge track={caseData.track_code} />
            </div>
            <h4 className="text-sm font-semibold mb-2">Order History / Events</h4>
            <Timeline events={events} />
          </div>
        )}
      </div>
    </div>
  )
}
