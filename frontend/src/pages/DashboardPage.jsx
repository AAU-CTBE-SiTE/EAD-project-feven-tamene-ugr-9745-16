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
  },
  {
    title: 'Inventory Items',
    value: '—',
    description: 'Items managed in stock',
    icon: 'INV',
    path: '/inventory',
  },
  {
    title: 'Purchase Requests',
    value: '—',
    description: 'Requests awaiting overview',
    icon: 'REQ',
    path: '/procurement',
  },
  {
    title: 'Purchase Orders',
    value: '—',
    description: 'Orders managed by procurement',
    icon: 'ORD',
    path: '/procurement',
  },
]

function DashboardPage() {
  const { user } = useAuth()

  const firstName = user?.fullName?.trim().split(/\s+/)[0] || 'there'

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
        {summaryCards.map((card) => (
          <article className="summary-card" key={card.title}>
            <div className="summary-card-top">
              <span className="summary-icon">{card.icon}</span>
              <span className="summary-status">LIVE DATA PENDING</span>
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

            <h3>Procurement activity will appear here</h3>

            <p>
              This section will display purchase requests and orders
              after we connect the dashboard to the Procurement API.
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

            <h3>Inventory information will appear here</h3>

            <p>
              Stock levels and low-stock alerts will be displayed
              after we connect the Inventory APIs.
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
          <Link to="/suppliers">Manage Suppliers</Link>
          <Link to="/inventory">View Inventory</Link>
          <Link to="/procurement">Open Procurement</Link>
        </div>
      </section>

    </div>
  )
}

export default DashboardPage