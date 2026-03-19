export default function StatCard({ label, value, unit, icon, color = 'accent', trend }) {
  const colorMap = {
    accent: 'text-accent bg-accent/10 border-accent/20',
    success: 'text-success bg-success/10 border-success/20',
    warning: 'text-warning bg-warning/10 border-warning/20',
    danger: 'text-danger bg-danger/10 border-danger/20',
    purple: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
  }

  return (
    <div className="card flex items-start gap-4">
      {icon && (
        <div className={`flex-shrink-0 p-2 rounded-lg border ${colorMap[color]}`}>
          {icon}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-gray-500 text-xs uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-white mt-0.5 truncate">
          {value ?? '—'}
          {unit && <span className="text-sm font-normal text-gray-400 ml-1">{unit}</span>}
        </p>
        {trend !== undefined && (
          <p className="text-xs text-gray-500 mt-1">{trend}</p>
        )}
      </div>
    </div>
  )
}
