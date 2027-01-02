import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router'

import ProtectedRoute from './components/ProtectedRoute'
import PublicRoute from './components/PublicRoute'
import DashboardLayout from './layouts/DashboardLayout'

import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import SuppliersPage from './pages/SuppliersPage'
import InventoryPage from './pages/InventoryPage'
import CategoriesPage from './pages/CategoriesPage'
import ProcurementPage from './pages/ProcurementPage'
import QuotationsPage from './pages/QuotationsPage'
import UserManagementPage from './pages/UserManagementPage'
import PurchaseOrdersPage from './pages/PurchaseOrdersPage'
import GoodsReceiptsPage from './pages/GoodsReceiptsPage'
import InvoicesPage from './pages/InvoicesPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route element={<PublicRoute />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/suppliers" element={<SuppliersPage />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/procurement" element={<ProcurementPage />} />
            <Route path="/quotations" element={<QuotationsPage />} />
            <Route path="/users" element={<UserManagementPage />} />
            <Route path="/purchase-orders" element={<PurchaseOrdersPage />} />
            <Route path="/goods-receipts" element={<GoodsReceiptsPage />} />
            <Route path="/invoices" element={<InvoicesPage />} />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />

      </Routes>
    </BrowserRouter>
  )
}

export default App
