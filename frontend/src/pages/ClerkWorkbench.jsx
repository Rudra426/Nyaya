import { useState } from 'react'
import { CasesAPI, TracksAPI } from '../api.js'
import SLABadge from '../components/SLABadge.jsx'
import { BrainCircuit, FileText, CheckCircle2, ChevronRight, Loader2 } from 'lucide-react'

export default function ClerkWorkbench() {
  const [form, setForm] = useState({
    cnr: '', title: '', case_type: 'CIVIL', urgency: 'NORMAL', parties_count: 2,
  })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: name === 'parties_count' ? Number(value) : value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)
    try {
      await CasesAPI.create(form)
      const classifyRes = await TracksAPI.classify(form.cnr)
      // Artificial delay to make it feel like AI is thinking
      setTimeout(() => {
        setResult(classifyRes.data)
        setLoading(false)
      }, 800)
    } catch (err) {
      alert(err.response?.data?.detail || 'Error filing case')
      setLoading(false)
    }
  }

  return (
    <div className="grid md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-slate-50 px-5 py-4 border-b border-slate-200 flex items-center gap-2">
          <FileText size={18} className="text-slate-500" />
          <h2 className="font-semibold text-slate-800">New Case Intake Form</h2>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">CNR Number</label>
            <input
              name="cnr" placeholder="e.g. DCM/2026/3001" value={form.cnr} onChange={handleChange}
              className="w-full border border-slate-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Case Title</label>
            <input
              name="title" placeholder="e.g. Sharma vs State" value={form.title} onChange={handleChange}
              className="w-full border border-slate-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Case Type</label>
              <select name="case_type" value={form.case_type} onChange={handleChange} className="w-full border border-slate-300 rounded-lg px-4 py-2 text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none">
                <option>CIVIL</option>
                <option>CRIMINAL</option>
                <option>FAMILY</option>
                <option>COMMERCIAL</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Urgency</label>
              <select name="urgency" value={form.urgency} onChange={handleChange} className="w-full border border-slate-300 rounded-lg px-4 py-2 text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none">
                <option>LOW</option>
                <option>NORMAL</option>
                <option>HIGH</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Number of Parties</label>
            <input
              type="number" name="parties_count" min="1" value={form.parties_count} onChange={handleChange}
              className="w-full border border-slate-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            />
          </div>
          
          <button
            type="submit" disabled={loading}
            className="w-full mt-4 flex items-center justify-center gap-2 bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 hover:shadow-md transition-all disabled:opacity-70"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <BrainCircuit size={18} />}
            {loading ? 'Analyzing Case Features...' : 'File Case & Run AI Classifier'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col relative">
        {/* Decorative background glow for AI */}
        {result && <div className="absolute top-0 right-0 w-64 h-64 bg-blue-100 rounded-full blur-3xl opacity-50 -z-10 pointer-events-none translate-x-1/2 -translate-y-1/2"></div>}
        
        <div className="bg-slate-50 px-5 py-4 border-b border-slate-200 flex items-center gap-2">
          <BrainCircuit size={18} className={loading ? "text-blue-500 animate-pulse" : "text-slate-500"} />
          <h2 className="font-semibold text-slate-800">Intelligent Classification</h2>
        </div>
        
        <div className="p-6 flex-1 flex flex-col justify-center">
          {!result && !loading && (
            <div className="text-center text-slate-400">
              <BrainCircuit size={48} className="mx-auto mb-3 opacity-20" />
              <p className="text-sm">Submit a case to see the AI's predicted track and reasoning.</p>
            </div>
          )}
          
          {loading && (
            <div className="text-center text-blue-500">
              <Loader2 size={48} className="animate-spin mx-auto mb-3 opacity-80" />
              <p className="text-sm font-medium animate-pulse">Running Random Forest Classifier...</p>
            </div>
          )}

          {result && !loading && (
            <div className="space-y-6 animate-in zoom-in-95 duration-300">
              <div className="bg-slate-50 border border-slate-100 p-5 rounded-xl text-center">
                <p className="text-sm text-slate-500 uppercase tracking-wider font-medium mb-3">Predicted Track</p>
                <div className="flex justify-center scale-125 mb-3">
                  <SLABadge track={result.predicted_track} />
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                  <CheckCircle2 size={12} />
                  {(result.confidence * 100).toFixed(1)}% Confidence Score
                </div>
              </div>
              
              <div>
                <p className="text-sm font-semibold text-slate-800 mb-3 flex items-center gap-2">
                  <ChevronRight size={16} className="text-blue-500" />
                  Key Decision Factors:
                </p>
                <div className="space-y-2">
                  {result.reasons.map((r, i) => (
                    <div key={i} className="flex gap-3 text-sm text-slate-600 bg-white border border-slate-100 p-3 rounded-lg shadow-sm">
                      <div className="mt-0.5 text-blue-400">•</div>
                      <div>{r}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
