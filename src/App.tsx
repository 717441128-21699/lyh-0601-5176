import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import Login from '@/pages/Login/Login';
import Dashboard from '@/pages/Dashboard/Dashboard';
import ProvinceDetail from '@/pages/ProvinceDetail/ProvinceDetail';
import AlertCenter from '@/pages/AlertCenter/AlertCenter';
import ApprovalCenter from '@/pages/ApprovalCenter/ApprovalCenter';
import Traceability from '@/pages/Traceability/Traceability';
import WeeklyReport from '@/pages/WeeklyReport/WeeklyReport';
import DataReport from '@/pages/DataReport/DataReport';
import UserManagement from '@/pages/System/UserManagement';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route element={<MainLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/province/:provinceCode" element={<ProvinceDetail />} />
          <Route path="/alerts" element={<AlertCenter />} />
          <Route path="/approvals" element={<ApprovalCenter />} />
          <Route path="/traceability" element={<Traceability />} />
          <Route path="/weekly-report" element={<WeeklyReport />} />
          <Route path="/data-report" element={<DataReport />} />
          <Route path="/system/users" element={<UserManagement />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}
