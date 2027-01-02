import { useCallback, useEffect, useState } from 'react'
import { Navigate } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import {
  getUsers,
  getDepartments,
  createUser,
  updateUser,
  setUserActive,
} from '../services/userService'
import './UserManagementPage.css'

const AVAILABLE_ROLES = [
  'ADMIN',
  'EMPLOYEE',
  'DEPARTMENT_HEAD',
  'PROCUREMENT_OFFICER',
  'STOREKEEPER',
]

const EMPTY_FORM = {
  fullName: '',
  email: '',
  password: '',
  phone: '',
  departmentId: '',
  roles: ['EMPLOYEE'],
  active: true,
}

function UserManagementPage() {
  const { user } = useAuth()
  const isAdmin = (user?.roles || []).includes('ADMIN')
  const [users, setUsers] = useState([])
  const [departments, setDepartments] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [userData, departmentData] = await Promise.all([
        getUsers(),
        getDepartments(),
      ])
      setUsers(Array.isArray(userData) ? userData : [])
      setDepartments(Array.isArray(departmentData) ? departmentData : [])
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load user accounts.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (isAdmin) loadData()
  }, [isAdmin, loadData])

  if (!isAdmin) return <Navigate to="/dashboard" replace />

  const changeField = (event) => {
    const { name, value, type, checked } = event.target
    setForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const toggleRole = (role) => {
    setForm((previous) => {
      if (previous.roles.includes(role)) {
        return { ...previous, roles: previous.roles.filter((item) => item !== role) }
      }
      if (role === 'ADMIN' || previous.roles.includes('ADMIN')) {
        return { ...previous, roles: [role] }
      }
      return { ...previous, roles: [...previous.roles, role] }
    })
  }

  const resetForm = () => {
    setForm(EMPTY_FORM)
    setEditingId(null)
  }

  const startEdit = (account) => {
    setEditingId(account.id)
    setForm({
      fullName: account.fullName || '',
      email: account.email || '',
      password: '',
      phone: account.phone || '',
      departmentId: account.departmentId ? String(account.departmentId) : '',
      roles: account.roles || [],
      active: account.active ?? true,
    })
    setError('')
    setNotice('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    if (!form.roles.length) {
      setError('Assign at least one role to this account.')
      return
    }
    if (!editingId && form.password.length < 8) {
      setError('A password of at least 8 characters is required.')
      return
    }

    const payload = {
      ...form,
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      password: form.password || null,
      departmentId: form.departmentId ? Number(form.departmentId) : null,
    }

    setSaving(true)
    try {
      if (editingId) {
        await updateUser(editingId, payload)
        setNotice('User account updated.')
      } else {
        await createUser(payload)
        setNotice('User account created.')
      }
      resetForm()
      await loadData()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save this user account.')
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (account) => {
    setError('')
    setNotice('')
    try {
      await setUserActive(account.id, !account.active)
      setNotice(`${account.fullName} ${account.active ? 'deactivated' : 'activated'}.`)
      await loadData()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update account status.')
    }
  }

  const visibleUsers = users.filter((account) => {
    const query = search.toLowerCase()
    return account.fullName?.toLowerCase().includes(query)
      || account.email?.toLowerCase().includes(query)
      || account.roles?.some((role) => role.toLowerCase().includes(query))
  })

  return (
    <main className="user-management-page">
      <header className="user-management-header">
        <div>
          <p className="user-management-eyebrow">ADMINISTRATION</p>
          <h1>User Management</h1>
          <p>Create accounts, assign roles and departments, and manage access.</p>
        </div>
        <button type="button" onClick={loadData} disabled={loading}>Refresh</button>
      </header>

      {error && <div className="user-management-alert error">{error}</div>}
      {notice && <div className="user-management-alert success">{notice}</div>}

      <section className="user-management-card">
        <h2>{editingId ? 'Edit User Account' : 'Create User Account'}</h2>
        <form onSubmit={submit} className="user-management-form">
          <label>Full name
            <input name="fullName" value={form.fullName} onChange={changeField} required />
          </label>
          <label>Email
            <input name="email" type="email" value={form.email} onChange={changeField} required />
          </label>
          <label>{editingId ? 'New password (optional)' : 'Initial password'}
            <input name="password" type="password" value={form.password} onChange={changeField}
              minLength={editingId ? undefined : 8} required={!editingId} autoComplete="new-password" />
          </label>
          <label>Phone
            <input name="phone" value={form.phone} onChange={changeField} />
          </label>
          <label>Department
            <select name="departmentId" value={form.departmentId} onChange={changeField}>
              <option value="">No department</option>
              {departments.map((department) => (
                <option key={department.id} value={department.id}>{department.name}</option>
              ))}
            </select>
          </label>

          <fieldset className="user-role-options">
            <legend>Assigned roles</legend>
            {AVAILABLE_ROLES.map((role) => (
              <label key={role}>
                <input type="checkbox" checked={form.roles.includes(role)}
                  onChange={() => toggleRole(role)} />
                {role.replaceAll('_', ' ')}
              </label>
            ))}
          </fieldset>

          {editingId && (
            <label className="user-active-toggle">
              <input type="checkbox" name="active" checked={form.active} onChange={changeField} />
              Account active
            </label>
          )}

          <div className="user-management-form-actions">
            <button type="submit" disabled={saving}>{saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Account'}</button>
            {editingId && <button type="button" className="secondary" onClick={resetForm}>Cancel</button>}
          </div>
        </form>
      </section>

      <section className="user-management-card">
        <div className="user-management-list-heading">
          <h2>All User Accounts</h2>
          <input value={search} onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, email, or role..." />
        </div>
        {loading ? <p>Loading accounts...</p> : (
          <div className="user-management-table-wrap">
            <table>
              <thead><tr><th>User</th><th>Department</th><th>Roles</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {visibleUsers.map((account) => (
                  <tr key={account.id}>
                    <td><strong>{account.fullName}</strong><small>{account.email}</small></td>
                    <td>{account.department || '—'}</td>
                    <td>{(account.roles || []).join(', ')}</td>
                    <td><span className={account.active ? 'user-status active' : 'user-status inactive'}>
                      {account.active ? 'Active' : 'Inactive'}
                    </span></td>
                    <td className="user-management-actions">
                      <button type="button" onClick={() => startEdit(account)}>Edit</button>
                      <button type="button" className="secondary" onClick={() => toggleActive(account)}>
                        {account.active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
                {visibleUsers.length === 0 && <tr><td colSpan="5">No user accounts found.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}

export default UserManagementPage
