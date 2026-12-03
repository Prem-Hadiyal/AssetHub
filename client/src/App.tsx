import { Navigate, Route, Routes } from 'react-router-dom';
import DashboardLayout from './components/layout/DashboardLayout';
import ProtectedRoute from './components/layout/ProtectedRoute';
import DashboardPage from './features/dashboard/DashboardPage';
import LoginPage from './features/auth/LoginPage';
import AssetsPage from './features/assets/AssetsPage';
import CategoriesPage from './features/categories/CategoriesPage';
import EmployeesPage from './features/employees/EmployeesPage';
import AssignmentsPage from './features/assignments/AssignmentsPage';
import MaintenancePage from './features/maintenance/MaintenancePage';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/assets" element={<AssetsPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/employees" element={<EmployeesPage />} />
          <Route path="/assignments" element={<AssignmentsPage />} />
          <Route path="/maintenance" element={<MaintenancePage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
