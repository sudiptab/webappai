import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function ForecastHistory() {
  const [forecasts, setForecasts] = useState<any[]>([]);

  useEffect(() => {
    api.get('/forecasts/').then(res => setForecasts(res.data.data));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-white">Forecast History</h1>
      <div className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700">
        <table className="w-full text-left text-gray-300">
          <thead className="bg-gray-700/50 text-gray-400 uppercase text-sm">
            <tr>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Period</th>
              <th className="px-4 py-3 text-right">Forecast</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {forecasts.map(f => (
              <tr key={f.id} className="hover:bg-gray-700/30">
                <td className="px-4 py-3">{f.sku}</td>
                <td className="px-4 py-3">{f.category}</td>
                <td className="px-4 py-3">{f.period}</td>
                <td className="px-4 py-3 text-right text-blue-400">{f.forecasted_units}</td>
                <td className="px-4 py-3 text-center">
                  <Link to={`/analysis/${f.id}`} className="text-blue-500 hover:text-blue-400">Analyze</Link>
                </td>
              </tr>
            ))}
            {forecasts.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">No forecasts found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
