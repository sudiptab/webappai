import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart, ReferenceLine } from 'recharts';

interface TrendData { period: string; historical_units: number; forecasted_units: number; }

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background:'white', border:'1px solid #e4eaf4',
      borderRadius:'12px', padding:'0.85rem 1.1rem',
      boxShadow:'0 8px 28px rgba(99,102,241,0.12)',
      minWidth:'170px',
    }}>
      <p style={{fontSize:'0.72rem',fontWeight:700,color:'#6b7280',textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:'0.6rem'}}>{label}</p>
      {payload.map((p: any) => (
        <div key={p.name} style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:'1rem',marginBottom:'0.3rem'}}>
          <div style={{display:'flex',alignItems:'center',gap:'0.45rem'}}>
            <span style={{width:'8px',height:'8px',borderRadius:'50%',background:p.color,display:'inline-block',flexShrink:0}}/>
            <span style={{fontSize:'0.8125rem',color:'#6b7280'}}>{p.name}</span>
          </div>
          <span style={{fontSize:'0.875rem',fontWeight:700,color:'#0f1728'}}>{p.value?.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
};

export default function TrendChart({ data }: Readonly<{ data: TrendData[] }>) {
  return (
    <div style={{height:'280px',width:'100%'}}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 16, left: -4, bottom: 0 }}>
          <defs>
            <linearGradient id="gradHist" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity={0.15}/>
              <stop offset="100%" stopColor="#6366f1" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="gradFore" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.12}/>
              <stop offset="100%" stopColor="#10b981" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false}/>
          <XAxis dataKey="period" tick={{fill:'#9ca3af',fontSize:12}} axisLine={{stroke:'#f1f5f9'}} tickLine={false}/>
          <YAxis tick={{fill:'#9ca3af',fontSize:12}} axisLine={false} tickLine={false} tickFormatter={v=>v>=1000?`${(v/1000).toFixed(0)}k`:String(v)}/>
          <Tooltip content={<CustomTooltip/>} cursor={{stroke:'rgba(99,102,241,0.15)',strokeWidth:1}}/>
          <Area type="monotone" dataKey="historical_units" name="Historical"
            stroke="#6366f1" strokeWidth={2.5} fill="url(#gradHist)"
            dot={{fill:'#6366f1',r:4,strokeWidth:2,stroke:'white'}}
            activeDot={{r:6,strokeWidth:2,stroke:'white'}}/>
          <Area type="monotone" dataKey="forecasted_units" name="Forecast"
            stroke="#10b981" strokeWidth={2.5} strokeDasharray="6 3" fill="url(#gradFore)"
            dot={{fill:'#10b981',r:4,strokeWidth:2,stroke:'white'}}
            activeDot={{r:6,strokeWidth:2,stroke:'white'}}/>
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
