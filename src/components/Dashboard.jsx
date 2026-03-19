import { useState, useEffect, useCallback } from 'react'
import { getDevices, getDataByDevice, getStats, signout } from '../api/client'
import { useAutoRefresh } from '../hooks/useAutoRefresh'
import Sidebar from './Sidebar'
import StatCard from './StatCard'
import SensorChart from './SensorChart'

const TIME_RANGES = [
  { label: '1H', hours: 1 },
  { label: '6H', hours: 6 },
  { label: '24H', hours: 24 },
  { label: '7D', hours: 168 },
]

// Extract numeric sensor fields from data records (exclude meta fields)
const META_FIELDS = new Set(['_id', 'device_id', 'timestamp', 'created_at', 'user_id'])
function getSensorFields(records) {
  const fields = new Set()
  records.slice(0, 20).forEach(r => {
    Object.entries(r).forEach(([k, v]) => {
      if (!META_FIELDS.has(k) && typeof v === 'number') fields.add(k)
    })
  })
  return [...fields]
}

function getTimeFilter(hours) {
  const now = new Date()
  const from = new Date(now.getTime() - hours * 60 * 60 * 1000)
  return { timestamp: { $gte: from.toISOString(), $lte: now.toISOString() } }
}

function formatTimestamp(ts) {
  if (!ts) return '—'
  const d = new Date(ts)
  return isNaN(d) ? ts : d.toLocaleString()
}

function LoadingSpinner() {
  return (
    <svg className="animate-spin w-5 h-5 text-accent" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
    </svg>
  )
}

export default function Dashboard({ auth, onSignout }) {
  const [devices, setDevices] = useState([])
  const [selectedDevice, setSelectedDevice] = useState(null)
  const [data, setData] = useState([])
  const [stats, setStats] = useState(null)
  const [loadingDevices, setLoadingDevices] = useState(true)
  const [loadingData, setLoadingData] = useState(false)
  const [timeRange, setTimeRange] = useState(TIME_RANGES[1]) // 6H default
  const [lastRefresh, setLastRefresh] = useState(null)
  const [error, setError] = useState('')

  // Load devices once
  useEffect(() => {
    getDevices(auth.session)
      .then(d => {
        setDevices(d.devices || [])
        if (d.devices?.length) setSelectedDevice(d.devices[0])
      })
      .catch(() => setError('Failed to load devices'))
      .finally(() => setLoadingDevices(false))
  }, [auth.session])

  // Load data when device or time range changes
  const fetchData = useCallback(async () => {
    if (!selectedDevice) return
    setLoadingData(true)
    setError('')
    try {
      const filters = getTimeFilter(timeRange.hours)
      const [dataRes, statsRes] = await Promise.all([
        getDataByDevice(auth.session, selectedDevice.device_id, filters, 200),
        getStats(auth.session, selectedDevice.device_id),
      ])
      setData(dataRes.data || [])
      setStats(statsRes.stats || null)
      setLastRefresh(new Date())
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch data')
    } finally {
      setLoadingData(false)
    }
  }, [auth.session, selectedDevice, timeRange])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Auto-refresh every 30s
  useAutoRefresh(fetchData, 30000, !!selectedDevice)

  const handleSignout = async () => {
    try { await signout(auth.session) } catch {}
    onSignout()
  }

  const sensorFields = getSensorFields(data)
  const latestRecord = data[0] || null

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        devices={devices}
        selectedId={selectedDevice?.device_id}
        onSelect={setSelectedDevice}
        onSignout={handleSignout}
        username={auth.username}
      />

      {/* Main content */}
      <main className="flex-1 overflow-y-auto bg-dark-900">
        {/* Top bar */}
        <div className="sticky top-0 z-10 bg-dark-900/80 backdrop-blur border-b border-dark-600 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="font-semibold text-white">
              {selectedDevice ? selectedDevice.device_name : 'Select a device'}
            </h2>
            {selectedDevice && (
              <span className="text-xs text-gray-600 font-mono">{selectedDevice.device_id}</span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {/* Time range selector */}
            <div className="flex bg-dark-700 rounded-lg p-0.5 border border-dark-500">
              {TIME_RANGES.map(r => (
                <button
                  key={r.label}
                  onClick={() => setTimeRange(r)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors
                    ${timeRange.label === r.label
                      ? 'bg-accent text-white'
                      : 'text-gray-400 hover:text-white'
                    }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
            {/* Refresh button */}
            <button
              onClick={fetchData}
              disabled={loadingData}
              className="btn-ghost p-2"
              title="Refresh"
            >
              {loadingData
                ? <LoadingSpinner />
                : <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
              }
            </button>
            {lastRefresh && (
              <span className="text-gray-600 text-xs hidden sm:block">
                {lastRefresh.toLocaleTimeString()}
              </span>
            )}
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Error */}
          {error && (
            <div className="bg-danger/10 border border-danger/30 text-danger text-sm px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {/* Loading devices */}
          {loadingDevices && (
            <div className="flex items-center gap-3 text-gray-500">
              <LoadingSpinner /> Loading devices...
            </div>
          )}

          {/* No device selected */}
          {!selectedDevice && !loadingDevices && (
            <div className="card text-center py-16 text-gray-600">
              <svg className="w-12 h-12 mx-auto mb-4 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                  d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18" />
              </svg>
              <p>Select a device from the sidebar</p>
            </div>
          )}

          {selectedDevice && (
            <>
              {/* Stat cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  label="Total Records"
                  value={stats?.total_records?.toLocaleString()}
                  color="accent"
                  icon={
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                        d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582 4 8 4s8 1.79 8 4" />
                    </svg>
                  }
                />
                <StatCard
                  label="In Range"
                  value={data.length.toLocaleString()}
                  trend={`Last ${timeRange.label}`}
                  color="success"
                  icon={
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  }
                />
                <StatCard
                  label="Sensor Fields"
                  value={sensorFields.length}
                  color="warning"
                  icon={
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                        d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  }
                />
                <StatCard
                  label="Last Data"
                  value={stats?.latest_record_timestamp
                    ? new Date(stats.latest_record_timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : '—'}
                  trend={stats?.latest_record_timestamp
                    ? new Date(stats.latest_record_timestamp).toLocaleDateString()
                    : ''}
                  color="purple"
                  icon={
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  }
                />
              </div>

              {/* Latest values */}
              {latestRecord && sensorFields.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider">Latest Readings</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                    {sensorFields.map(field => (
                      <div key={field} className="card">
                        <p className="text-gray-500 text-xs capitalize mb-1">{field.replace(/_/g, ' ')}</p>
                        <p className="text-xl font-bold text-white">
                          {latestRecord[field] !== undefined ? latestRecord[field] : '—'}
                        </p>
                        <p className="text-gray-600 text-xs mt-1">
                          {latestRecord.timestamp
                            ? new Date(latestRecord.timestamp).toLocaleTimeString()
                            : ''}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Charts */}
              {sensorFields.length > 0 && data.length > 1 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider">
                    Sensor History ({timeRange.label})
                  </h3>
                  {/* Group fields in pairs for separate charts */}
                  {sensorFields.length <= 3 ? (
                    <SensorChart data={data} fields={sensorFields} title="All Sensors" />
                  ) : (
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                      {/* Split into groups of 3 */}
                      {Array.from({ length: Math.ceil(sensorFields.length / 3) }, (_, i) =>
                        sensorFields.slice(i * 3, i * 3 + 3)
                      ).map((group, i) => (
                        <SensorChart
                          key={i}
                          data={data}
                          fields={group}
                          title={group.map(f => f.replace(/_/g, ' ')).join(', ')}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* No data */}
              {!loadingData && data.length === 0 && (
                <div className="card text-center py-12 text-gray-600">
                  <svg className="w-10 h-10 mx-auto mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                      d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                  </svg>
                  <p>No data in the selected time range</p>
                  <p className="text-sm mt-1">Try selecting a wider range</p>
                </div>
              )}

              {/* Raw data table */}
              {data.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider">
                    Recent Records
                  </h3>
                  <div className="card overflow-x-auto p-0">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-dark-500">
                          <th className="text-left text-gray-500 font-medium px-4 py-3 text-xs uppercase">Timestamp</th>
                          {sensorFields.map(f => (
                            <th key={f} className="text-left text-gray-500 font-medium px-4 py-3 text-xs uppercase capitalize">
                              {f.replace(/_/g, ' ')}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {data.slice(0, 50).map((row, i) => (
                          <tr key={row._id || i} className="border-b border-dark-600 hover:bg-dark-600 transition-colors">
                            <td className="px-4 py-2.5 text-gray-400 text-xs font-mono whitespace-nowrap">
                              {formatTimestamp(row.timestamp || row.created_at)}
                            </td>
                            {sensorFields.map(f => (
                              <td key={f} className="px-4 py-2.5 text-white font-medium">
                                {row[f] !== undefined ? row[f] : <span className="text-gray-600">—</span>}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {data.length > 50 && (
                      <p className="text-center text-gray-600 text-xs py-3 border-t border-dark-600">
                        Showing 50 of {data.length} records
                      </p>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  )
}
