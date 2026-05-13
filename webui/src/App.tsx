import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, AdminRoute, AnalystRoute } from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ForecastHistory from './pages/ForecastHistory';
import AnalysisReport from './pages/AnalysisReport';

const ForecastEntry = () => <div className="p-4 text-white">Forecast Entry Placeholder</div>;
const Settings = () => <div className="p-4 text-white">Settings Placeholder</div>;

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/forecasts" element={<ForecastHistory />} />
              <Route path="/analysis/:id" element={<AnalysisReport />} />
              
              <Route element={<AnalystRoute />}>
                <Route path="/forecasts/new" element={<ForecastEntry />} />
              </Route>
              
              <Route element={<AdminRoute />}>
                <Route path="/settings" element={<Settings />} />
              </Route>
            </Route>
          </Route>
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
