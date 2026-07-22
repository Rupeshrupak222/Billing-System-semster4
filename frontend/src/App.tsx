import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider } from '@/components/theme-provider';
import { AuthProvider } from '@/context/AuthContext';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import AdminLayout from '@/components/layout/AdminLayout';
import StaffLayout from '@/components/layout/StaffLayout';
import LandingPage from '@/pages/LandingPage';
import LoginPage from '@/pages/auth/LoginPage';
import AdminLoginPage from '@/pages/auth/AdminLoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import StaffLoginPage from '@/pages/auth/StaffLoginPage';
import AdminDashboardPage from '@/pages/dashboard/AdminDashboardPage';
import StaffDashboardPage from '@/pages/dashboard/StaffDashboardPage';
import CustomersPage from '@/pages/customers/CustomersPage';
import ProductsPage from '@/pages/products/ProductsPage';
import InvoicesPage from '@/pages/invoices/InvoicesPage';
import PaymentsPage from '@/pages/payments/PaymentsPage';
import ExpensesPage from '@/pages/expenses/ExpensesPage';
import InventoryPage from '@/pages/inventory/InventoryPage';
import PurchasePage from '@/pages/purchase/PurchasePage';
import SchoolBillingPage from '@/pages/school-billing/SchoolBillingPage';
import ReportsPage from '@/pages/reports/ReportsPage';
import SettingsPage from '@/pages/settings/SettingsPage';
import StaffManagementPage from '@/pages/staff/StaffManagementPage';

function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="adyapan-theme">
      <AuthProvider>
        <Routes>
          {/* Landing page */}
          <Route path="/" element={<LandingPage />} />

          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/login/staff" element={<StaffLoginPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Admin routes - Only OWNER and ADMIN can access */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['OWNER', 'ADMIN']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="customers" element={<CustomersPage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="invoices" element={<InvoicesPage />} />
            <Route path="payments" element={<PaymentsPage />} />
            <Route path="expenses" element={<ExpensesPage />} />
            <Route path="inventory" element={<InventoryPage />} />
            <Route path="purchase" element={<PurchasePage />} />
            <Route path="school-billing" element={<SchoolBillingPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="staff" element={<StaffManagementPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          {/* Staff routes - EMPLOYEE and other roles */}
          <Route
            path="/staff"
            element={
              <ProtectedRoute allowedRoles={['EMPLOYEE', 'STAFF']}>
                <StaffLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/staff/dashboard" replace />} />
            <Route path="dashboard" element={<StaffDashboardPage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="invoices" element={<InvoicesPage />} />
            <Route path="payments" element={<PaymentsPage />} />
          </Route>

          {/* Default redirect */}
          <Route path="/dashboard" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
