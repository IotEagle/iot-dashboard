export default function Sidebar({ devices, selectedId, onSelect, onSignout, username }) {
  return (
    <aside className="flex flex-col w-64 shrink-0 bg-dark-800 border-r border-dark-600 h-screen">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-dark-600">
        <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center">
          <svg className="w-4 h-4 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18" />
          </svg>
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-white text-sm truncate">IoT Dashboard</p>
          <p className="text-gray-500 text-xs truncate">{username}</p>
        </div>
      </div>

      {/* Devices list */}
      <div className="flex-1 overflow-y-auto py-3 px-3">
        <p className="text-gray-600 text-xs uppercase tracking-wider px-2 mb-2">Devices</p>
        {devices.length === 0 ? (
          <p className="text-gray-600 text-sm px-2 py-4">No devices found</p>
        ) : (
          <ul className="space-y-1">
            {devices.map(device => (
              <li key={device.device_id}>
                <button
                  onClick={() => onSelect(device)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors flex items-center gap-3
                    ${selectedId === device.device_id
                      ? 'bg-accent/10 border border-accent/20 text-accent'
                      : 'hover:bg-dark-600 text-gray-300 hover:text-white border border-transparent'
                    }`}
                >
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    selectedId === device.device_id ? 'bg-accent' : 'bg-dark-500'
                  }`} />
                  <span className="text-sm font-medium truncate">{device.device_name}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Signout */}
      <div className="px-3 py-3 border-t border-dark-600">
        <button
          onClick={onSignout}
          className="w-full btn-ghost flex items-center gap-2 text-sm"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Sign Out
        </button>
      </div>
    </aside>
  )
}
