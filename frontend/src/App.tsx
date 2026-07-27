import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider } from '@/components/theme-provider';
import { AuthProvider } from '@/context/AuthContext';
import ProtectedRoute from '@/components/auth/ProtectedRoute';

// Layouts
import AdminLayout from '@/components/layout/AdminLayout';
import StaffLayout from '@/components/layout/StaffLayout';

// Auth pages
import AdminLoginPage  from '@/pages/auth/AdminLoginPage';
import StaffLoginPage  from '@/pages/auth/StaffLoginPage';
import RegisterPage    from '@/pages/auth/RegisterPage';
import AdminRegisterPage from '@/pages/auth/AdminRegisterPage';
import StaffRegisterPage from '@/pages/auth/StaffRegisterPage';

// Admin pages
import AdminDashboardPage  from '@/pages/dashboard/AdminDashboardPage';
import CustomersPage       from '@/pages/customers/CustomersPage';
import ProductsPage        from '@/pages/products/ProductsPage';
import InvoicesPage        from '@/pages/invoices/InvoicesPage';
import PaymentsPage        from '@/pages/payments/PaymentsPage';
import ExpensesPage        from '@/pages/expenses/ExpensesPage';
import InventoryPage       from '@/pages/inventory/InventoryPage';
import PurchasePage        from '@/pages/purchase/PurchasePage';
import ReportsPage         from '@/pages/reports/ReportsPage';
import SettingsPage        from '@/pages/settings/SettingsPage';
import StaffManagementPage from '@/pages/staff/StaffManagementPage';
import SchoolBillingPage   from '@/pages/school-billing/SchoolBillingPage';
import AdminProfilePage    from '@/pages/profile/AdminProfilePage';

// Staff-specific pages (no delete, restricted UI)
import StaffDashboardPage  from '@/pages/dashboard/StaffDashboardPage';
import StaffCustomersPage  from '@/pages/staff/StaffCustomersPage';
import StaffInvoicesPage   from '@/pages/staff/StaffInvoicesPage';
import StaffInventoryPage  from '@/pages/staff/StaffInventoryPage';
import StaffProfilePage    from '@/pages/staff/StaffProfilePage';

const ADMIN_ROLES = ['OWNER', 'ADMIN'];
const STAFF_ROLES = ['EMPLOYEE', 'STAFF'];

function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="adyapan-theme">
      <AuthProvider>
        <Routes>
          {/* ── Public / Auth routes ─────────────────────────────── */}
          <Route path="/admin/login"  element={<AdminLoginPage />} />
          <Route path="/staff/login"  element={<StaffLoginPage />} />
          <Route path="/admin/register" element={<AdminRegisterPage />} />
          <Route path="/staff/register" element={<StaffRegisterPage />} />
          <Route path="/register"     element={<AdminRegisterPage />} />

          {/* Legacy /login → staff login */}
          <Route path="/login" element={<Navigate to="/staff/login" replace />} />

          {/* ── Admin routes ─────────────────────────────────────── */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard"     element={<AdminDashboardPage />} />
            <Route path="customers"     element={<CustomersPage />} />
            <Route path="products"      element={<ProductsPage />} />
            <Route path="invoices"      element={<InvoicesPage />} />
            <Route path="payments"      element={<PaymentsPage />} />
            <Route path="expenses"      element={<ExpensesPage />} />
            <Route path="inventory"     element={<InventoryPage />} />
            <Route path="purchase"      element={<PurchasePage />} />
            <Route path="school-billing" element={<SchoolBillingPage />} />
            <Route path="reports"       element={<ReportsPage />} />
            <Route path="staff"         element={<StaffManagementPage />} />
            <Route path="settings"      element={<SettingsPage />} />
            <Route path="profile"      element={<AdminProfilePage />} />
          </Route>

          {/* ── Staff routes ─────────────────────────────────────── */}
          <Route
            path="/staff"
            element={
              <ProtectedRoute allowedRoles={STAFF_ROLES}>
                <StaffLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/staff/dashboard" replace />} />
            <Route path="dashboard"  element={<StaffDashboardPage />} />
            <Route path="customers"  element={<StaffCustomersPage />} />
            <Route path="invoices"   element={<StaffInvoicesPage />} />
            <Route path="inventory"  element={<StaffInventoryPage />} />
            <Route path="profile"    element={<StaffProfilePage />} />
          </Route>

          {/* ── Default redirects ────────────────────────────────── */}
          <Route path="/"          element={<Navigate to="/admin/login" replace />} />
          <Route path="/dashboard" element={<Navigate to="/admin/login" replace />} />
          <Route path="*"          element={<Navigate to="/admin/login" replace />} />
        </Routes>
        <Toaster />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
