import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Scale, UserCircle2, ChevronDown } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'

const links = [
  { to: '/judge', label: 'Judge View' },
  { to: '/clerk', label: 'Clerk View' },
  { to: '/public', label: 'Public View' },
  { to: '/admin', label: 'Admin View' },
]

export default function Navbar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef])

  const currentRole = links.find(l => l.to === pathname)?.label || 'Select Role'

  return (
    <nav className="bg-white/80 backdrop-blur-md border-b shadow-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-slate-900 p-1.5 rounded-lg">
            <Scale className="text-white" size={20} />
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-900">DCM<span className="text-blue-600">.</span></span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative" ref={dropdownRef}>
            <button 
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            >
              <UserCircle2 size={16} />
              Simulate: {currentRole}
              <ChevronDown size={14} className="ml-1 opacity-50" />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden py-1">
                <div className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Switch Role</div>
                {links.map((l) => (
                  <button
                    key={l.to}
                    onClick={() => {
                      navigate(l.to)
                      setDropdownOpen(false)
                    }}
                    className={`w-full text-left px-4 py-2 text-sm ${
                      pathname === l.to ? 'bg-blue-50 text-blue-700 font-medium' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

