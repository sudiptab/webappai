import { useEffect, useState } from 'react';
import api from '../api/axios';
import TrendChart from '../components/TrendChart';

interface DashboardData {
  kpis: {
    total_skus: number;
    total_forecasted_units: number;
    high_risk_count: number;
  };
  trends: any[];
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/dashboard/kpis')
      .then(res => setData(res.data.data))
      .catch(err => setError(err.response?.data?.detail?.error || 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-gray-400">Loading dashboard...</div>;
  if (error) return <div className="text-red-400">{error}</div>;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Dashboard Overview</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-sm">
          <h3 className="text-gray-400 text-sm font-medium mb-1">Total SKUs Tracked</h3>
          <p className="text-3xl font-bold text-white">{data.kpis.total_skus}</p>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-sm">
          <h3 className="text-gray-400 text-sm font-medium mb-1">Forecasted Volume</h3>
          <p className="text-3xl font-bold text-blue-400">{data.kpis.total_forecasted_units.toLocaleString()}</p>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-sm">
          <h3 className="text-gray-400 text-sm font-medium mb-1">High Risk Forecasts</h3>
          <p className="text-3xl font-bold text-red-400">{data.kpis.high_risk_count}</p>
        </div>
      </div>

      <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-sm">
        <h2 className="text-lg font-semibold text-white mb-4">Demand Trend Analysis</h2>
        <TrendChart data={data.trends} />
      </div>
    </div>
  );
}
