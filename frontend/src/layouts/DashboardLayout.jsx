import { NavLink, Outlet, useNavigate } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import './DashboardLayout.css'

const navigation = [
  { name: 'Dashboard', path: '/dashboard', icon: '⌂' },
  { name: 'Suppliers', path: '/suppliers', icon: '♧' },
  { name: 'Inventory', path: '/inventory', icon: '▦' },
  { name: 'Categories', path: '/categories', icon: '▤' },
  { name: 'Procurement', path: '/procurement', icon: '⇄' },
]

function DashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const initials = user?.fullName
    ?.split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || 'U'

  return (
    <div className="app-shell">

      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark">H</div>

          <div className="brand-details">
            <h2>HOVENTRA</h2>
            <span>HOTEL MANAGEMENT</span>
          </div>
        </div>

        <div className="sidebar-section-label">
          MAIN MENU
        </div>

        <nav className="sidebar-nav">
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/dashboard'}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-text">{item.name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <strong>HOVENTRA</strong>
            <span>Hotel Procurement System</span>
          </div>

          <button
            className="sidebar-logout"
            onClick={handleLogout}
          >
            <span>↪</span>
            <span className="nav-text">Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="workspace">

        <header className="topbar">
          <div className="topbar-title">
            <span>HOTEL OPERATIONS</span>
            <h2>Management Workspace</h2>
          </div>

          <div className="topbar-user">
            <div className="user-avatar">{initials}</div>

            <div className="user-details">
              <strong>{user?.fullName || 'User'}</strong>
              <span>{user?.email || ''}</span>
            </div>

            <button
              className="logout-button"
              onClick={handleLogout}
            >
              Sign Out
            </button>
          </div>
        </header>

        <main className="workspace-content">
          <Outlet />
        </main>

      </div>
    </div>
  )
}

export default DashboardLayout