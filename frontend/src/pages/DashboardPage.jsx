import { Link } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import './DashboardPage.css'

const summaryCards = [
  {
    title: 'Suppliers',
    value: '—',
    description: 'Registered suppliers',
    icon: 'SUP',
    path: '/suppliers',
    roles: ['ADMIN', 'STOREKEEPER', 'PROCUREMENT_OFFICER'],
  },
  {
    title: 'Inventory Items',
    value: '—',
    description: 'Items managed in stock',
    icon: 'INV',
    path: '/inventory',
    roles: ['ADMIN', 'STOREKEEPER', 'PROCUREMENT_OFFICER', 'DEPARTMENT_HEAD', 'EMPLOYEE'],
  },
  {
    title: 'Categories',
    value: '—',
    description: 'Inventory item categories',
    icon: 'CAT',
    path: '/categories',
    roles: ['ADMIN', 'STOREKEEPER', 'PROCUREMENT_OFFICER', 'DEPARTMENT_HEAD', 'EMPLOYEE'],
  },
  {
    title: 'Purchase Requests',
    value: '—',
    description: 'Purchase requests and their status',
    icon: 'REQ',
    path: '/procurement',
    roles: ['ADMIN', 'STOREKEEPER', 'PROCUREMENT_OFFICER', 'DEPARTMENT_HEAD', 'EMPLOYEE'],
  },
  {
    title: 'Quotations',
    value: '—',
    description: 'Supplier quotations',
    icon: 'QUO',
    path: '/quotations',
    roles: ['ADMIN', 'PROCUREMENT_OFFICER'],
  },
  {
    title: 'Purchase Orders',
    value: '—',
    description: 'Approved supplier orders',
    icon: 'PO',
    path: '/purchase-orders',
    roles: ['ADMIN', 'PROCUREMENT_OFFICER', 'STOREKEEPER'],
  },
  {
    title: 'Goods Receipts',
    value: '—',
    description: 'Delivered and accepted goods',
    icon: 'GR',
    path: '/goods-receipts',
    roles: ['ADMIN', 'PROCUREMENT_OFFICER', 'STOREKEEPER'],
  },
  {
    title: 'Invoices',
    value: '—',
    description: 'Supplier invoice tracking',
    icon: 'INV',
    path: '/invoices',
    roles: ['ADMIN', 'PROCUREMENT_OFFICER', 'STOREKEEPER'],
  },
  {
    title: 'User Management',
    value: '—',
    description: 'Accounts, roles, and departments',
    icon: 'USR',
    path: '/users',
    roles: ['ADMIN'],
  },
]

function DashboardPage() {
  const { user } = useAuth()

  const roles = user?.roles || []
  const firstName = user?.fullName?.trim().split(/\s+/)[0] || 'there'

  const visibleCards = summaryCards.filter((card) =>
    card.roles.some((role) => roles.includes(role))
  )

  const canManageSuppliers = roles.includes('PROCUREMENT_OFFICER') && !roles.includes('ADMIN')
  const canManageQuotations = roles.includes('PROCUREMENT_OFFICER') && !roles.includes('ADMIN')
  const isStorekeeper = roles.includes('STOREKEEPER') && !roles.includes('ADMIN')

  return (
    <div className="dashboard-page">
      <section className="dashboard-welcome">
        <div>
          <p className="dashboard-eyebrow">OVERVIEW</p>
          <h1>Welcome back, {firstName}!</h1>
          <p>
            Here is your hotel procurement and inventory workspace.
          </p>
        </div>

        <div className="dashboard-date">
          <span>YOUR WORKSPACE</span>
          <strong>HOVENTRA</strong>
        </div>
      </section>

      <section className="summary-grid">
        {visibleCards.map((card) => (
          <article className="summary-card" key={card.title}>
            <div className="summary-card-top">
              <span className="summary-icon">{card.icon}</span>
              <span className="summary-status">OVERVIEW</span>
            </div>

            <h2>{card.value}</h2>
            <h3>{card.title}</h3>
            <p>{card.description}</p>

            <Link to={card.path} className="summary-link">
              Open section →
            </Link>
          </article>
        ))}
      </section>

      <section className="dashboard-lower-grid">
        <article className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <p className="dashboard-eyebrow">PROCUREMENT</p>
              <h2>Purchase Activity</h2>
            </div>

            <Link to="/procurement">View section →</Link>
          </div>

          <div className="empty-state">
            <div className="empty-state-icon">REQ</div>
            <h3>Purchase activity</h3>
            <p>
              View and manage purchase requests according to your
              assigned role and department permissions.
            </p>
          </div>
        </article>

        <article className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <p className="dashboard-eyebrow">INVENTORY</p>
              <h2>Inventory Overview</h2>
            </div>

            <Link to="/inventory">View section →</Link>
          </div>

          <div className="empty-state">
            <div className="empty-state-icon">INV</div>
            <h3>Inventory information</h3>
            <p>
              View inventory items and stock information available
              to your account.
            </p>
          </div>
        </article>
      </section>

      <section className="quick-actions">
        <div>
          <p className="dashboard-eyebrow">QUICK ACCESS</p>
          <h2>Manage your operations</h2>
        </div>

        <div className="quick-action-links">
          {canManageSuppliers && (
            <Link to="/suppliers">Manage Suppliers</Link>
          )}

          <Link to="/inventory">View Inventory</Link>
          <Link to="/categories">View Categories</Link>
          <Link to="/procurement">Open Procurement</Link>

          {canManageQuotations && (
            <>
              <Link to="/quotations">Manage Quotations</Link>
              <Link to="/purchase-orders">Manage Purchase Orders</Link>
              <Link to="/invoices">Manage Invoices</Link>
            </>
          )}
          {isStorekeeper && (
            <>
              <Link to="/goods-receipts">Record Goods Receipt</Link>
              <Link to="/inventory">Manage Inventory</Link>
            </>
          )}
          {roles.includes('ADMIN') && <Link to="/users">Manage User Accounts</Link>}
        </div>
      </section>
    </div>
  )
}

export default DashboardPage