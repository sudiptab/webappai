import {
  ComposedChart, Area, Bar, Line,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, ReferenceLine,
} from 'recharts';

interface TrendData {
  period: string;
  historical_units: number;
  forecasted_units: number;
  variance?: number;
  variance_pct?: number;
  sku_count?: number;
}

const fmt = (v: number) => (Math.abs(v) >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v));

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'white', border: '1px solid #e4eaf4',
      borderRadius: '12px', padding: '0.85rem 1.1rem',
      boxShadow: '0 8px 28px rgba(99,102,241,0.12)', minWidth: '200px',
    }}>
      <p style={{ fontSize: '0.72rem', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.6rem' }}>{label}</p>
      {payload.map((p: any) => (
        <div key={p.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '0.3rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: p.color, display: 'inline-block', flexShrink: 0 }} />
            <span style={{ fontSize: '0.8125rem', color: '#6b7280' }}>{p.name}</span>
          </div>
          <span style={{ fontSize: '0.875rem', fontWeight: 700, color: p.value < 0 ? '#dc2626' : '#0f1728' }}>
            {p.name === 'Variance %' ? `${p.value > 0 ? '+' : ''}${p.value}%` : (p.name === 'SKUs' ? p.value : (p.value >= 0 ? '+' : '') + p.value?.toLocaleString())}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function TrendChart({ data }: Readonly<{ data: TrendData[] }>) {
  const hasVariance = data.some(d => d.variance !== undefined);
  return (
    <div style={{ height: '320px', width: '100%' }}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 24, left: -4, bottom: 0 }}>
          <defs>
            <linearGradient id="gradHist" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity={0.18} />
              <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradFore" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.14} />
              <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis dataKey="period" tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={{ stroke: '#f1f5f9' }} tickLine={false} />

          {/* Left axis: units */}
          <YAxis yAxisId="units" tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={fmt} />

          {/* Right axis: variance % */}
          {hasVariance && (
            <YAxis yAxisId="pct" orientation="right" tick={{ fill: '#f59e0b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
          )}

          <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(99,102,241,0.15)', strokeWidth: 1 }} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '0.8rem', paddingTop: '0.5rem' }} />

          <ReferenceLine yAxisId="units" y={0} stroke="#e5e7eb" />

          {/* Historical area */}
          <Area yAxisId="units" type="monotone" dataKey="historical_units" name="Historical"
            stroke="#6366f1" strokeWidth={2.5} fill="url(#gradHist)"
            dot={{ fill: '#6366f1', r: 4, strokeWidth: 2, stroke: 'white' }}
            activeDot={{ r: 6, strokeWidth: 2, stroke: 'white' }} />

          {/* Forecast area */}
          <Area yAxisId="units" type="monotone" dataKey="forecasted_units" name="Forecast"
            stroke="#10b981" strokeWidth={2.5} strokeDasharray="6 3" fill="url(#gradFore)"
            dot={{ fill: '#10b981', r: 4, strokeWidth: 2, stroke: 'white' }}
            activeDot={{ r: 6, strokeWidth: 2, stroke: 'white' }} />

          {/* Variance bars */}
          {hasVariance && (
            <Bar yAxisId="units" dataKey="variance" name="Variance (units)"
              fill="#f59e0b" fillOpacity={0.55} radius={[3, 3, 0, 0]} barSize={14} />
          )}

          {/* Variance % line (right axis) */}
          {hasVariance && (
            <Line yAxisId="pct" type="monotone" dataKey="variance_pct" name="Variance %"
              stroke="#f59e0b" strokeWidth={1.5} strokeDasharray="4 2"
              dot={{ fill: '#f59e0b', r: 3, strokeWidth: 2, stroke: 'white' }}
              activeDot={{ r: 5 }} />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
