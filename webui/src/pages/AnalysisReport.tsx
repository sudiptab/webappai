import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';

export default function AnalysisReport() {
  const { id } = useParams<{ id: string }>();
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [contextInput, setContextInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const fetchReport = async () => {
    try {
      const res = await api.get(`/analyses/${id}`);
      setReport(res.data.data);
      if (res.data.data.status === 'PENDING') {
        setTimeout(fetchReport, 3000); // poll every 3s
      } else {
        setLoading(false);
        setIsGenerating(false);
      }
    } catch (e: any) {
      if (e.response?.status === 404) {
        triggerAnalysis('');
      } else {
        setLoading(false);
      }
    }
  };

  const triggerAnalysis = async (ctx: string) => {
    setIsGenerating(true);
    try {
      await api.post('/analyses/', { forecast_id: id, additional_context: ctx });
      setTimeout(fetchReport, 2000);
    } catch (e) {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [id]);

  if (loading) return <div className="text-gray-400">Loading analysis...</div>;
  if (!report) return <div className="text-red-400">Failed to load report.</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white">AI Analysis Report</h1>
        <button onClick={() => window.print()} className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded text-white transition">Export PDF</button>
      </div>

      {(report.status === 'PENDING' || isGenerating) ? (
        <div className="bg-gray-800 p-8 rounded-lg text-center border border-gray-700">
          <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-300">The AI is generating your analysis. Please wait...</p>
        </div>
      ) : (
        <>
          <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
            <div className="flex justify-between mb-4">
              <span className={`px-3 py-1 rounded text-sm font-bold ${report.risk_level === 'HIGH' ? 'bg-red-900/50 text-red-400' : report.risk_level === 'MEDIUM' ? 'bg-yellow-900/50 text-yellow-400' : 'bg-green-900/50 text-green-400'}`}>
                Risk: {report.risk_level}
              </span>
              <span className="text-gray-400 text-sm">Confidence: {report.confidence_score}%</span>
            </div>
            
            <h3 className="text-lg font-semibold text-white mb-2">Explanation</h3>
            <p className="text-gray-300 leading-relaxed mb-6">{report.explanation}</p>
            
            <h3 className="text-lg font-semibold text-white mb-2">Recommended Actions</h3>
            <ul className="list-disc list-inside text-gray-300 space-y-2">
              {report.recommended_actions?.map((action: string, i: number) => (
                <li key={i}>{action}</li>
              ))}
            </ul>
          </div>

          <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-2">Regenerate with Context</h3>
            <div className="flex space-x-4">
              <input 
                type="text" 
                value={contextInput}
                onChange={(e) => setContextInput(e.target.value)}
                placeholder="E.g., Competitor launched a promotion" 
                className="flex-1 bg-gray-700 text-white p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <button 
                onClick={() => triggerAnalysis(contextInput)}
                className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded text-white font-semibold transition"
              >
                Regenerate
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
