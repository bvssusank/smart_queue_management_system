import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import PortalLayout from './layout/PortalLayout';
import Landing from './pages/Landing';
import CustomerLogin from './pages/customer/CustomerLogin';
import CustomerRegister from './pages/customer/CustomerRegister';
import SelectService from './pages/customer/SelectService';
import MyToken from './pages/customer/MyToken';
import StaffLogin from './pages/staff/StaffLogin';
import StaffDashboard from './pages/staff/StaffDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ManageCounters from './pages/admin/ManageCounters';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/customer/login" element={<CustomerLogin />} />
      <Route path="/customer/register" element={<CustomerRegister />} />
      <Route path="/staff/login" element={<StaffLogin />} />

      <Route
        path="/customer"
        element={
          <ProtectedRoute roles={['CUSTOMER']}>
            <PortalLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<SelectService />} />
        <Route path="token" element={<MyToken />} />
      </Route>

      <Route
        path="/staff"
        element={
          <ProtectedRoute roles={['STAFF']}>
            <PortalLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<StaffDashboard />} />
      </Route>

      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={['ADMIN']}>
            <PortalLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<ManageUsers />} />
        <Route path="counters" element={<ManageCounters />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
