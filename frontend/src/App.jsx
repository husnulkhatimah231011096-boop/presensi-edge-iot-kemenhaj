import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import AttendanceHistory from './pages/AttendanceHistory';
import AuditLogs from './pages/AuditLogs';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/presensi" element={<AttendanceHistory />} />
          <Route path="/pegawai" element={<Employees />} />
          <Route path="/audit" element={<AuditLogs />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
