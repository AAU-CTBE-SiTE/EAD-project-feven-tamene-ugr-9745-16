
import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import {
  getSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} from '../services/supplierService'
import './SuppliersPage.css'

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  active: true,
}

function SuppliersPage() {
  const { user } = useAuth()
  const canManage = (user?.roles || []).includes('PROCUREMENT_OFFICER') && !(user?.roles || []).includes('ADMIN')
  const [suppliers, setSuppliers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const [supplierToDelete, setSupplierToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const loadSuppliers = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getSuppliers()
      setSuppliers(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load suppliers. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let ignore = false

    const fetchSuppliers = async () => {
      try {
        const data = await getSuppliers()

        if (!ignore) {
          setSuppliers(Array.isArray(data) ? data : [])
          setError('')
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.message ||
              'Unable to load suppliers. Please try again.'
          )
        }
      } finally {
        if (!ignore) {
          setLoading(false)
        }
      }
    }

    fetchSuppliers()

    return () => {
      ignore = true
    }
  }, [])

  const filteredSuppliers = suppliers.filter((supplier) => {
    const term = search.toLowerCase()

    return (
      supplier.name?.toLowerCase().includes(term) ||
      supplier.email?.toLowerCase().includes(term) ||
      supplier.phone?.toLowerCase().includes(term)
    )
  })

  const openAddForm = () => {
    setEditingId(null)
    setForm(emptyForm)
    setError('')
    setNotice('')
    setShowForm(true)
  }

  const openEditForm = (supplier) => {
    setEditingId(supplier.id)
    setForm({
      name: supplier.name || '',
      email: supplier.email || '',
      phone: supplier.phone || '',
      active: supplier.active ?? true,
    })
    setError('')
    setNotice('')
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setForm(emptyForm)
  }

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!form.name.trim()) {
      setError('Supplier name is required.')
      return
    }

    try {
      setSaving(true)
      setError('')
      setNotice('')

      const supplierData = {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        active: form.active,
      }

      if (editingId !== null) {
        await updateSupplier(editingId, supplierData)
        setNotice('Supplier updated successfully.')
      } else {
        await createSupplier(supplierData)
        setNotice('Supplier added successfully.')
      }

      closeForm()
      await loadSuppliers()
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to save supplier. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!supplierToDelete) return

    try {
      setDeleting(true)
      setError('')
      setNotice('')

      await deleteSupplier(supplierToDelete.id)

      setNotice('Supplier deleted successfully.')
      setSupplierToDelete(null)

      await loadSuppliers()
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to delete supplier.'
      )
    } finally {
      setDeleting(false)
    }
  }

  return (
    <main className="suppliers-page">
      <header className="suppliers-header">
        <div>
          <p className="suppliers-eyebrow">
            HOVENTRA / PROCUREMENT MANAGEMENT
          </p>

          <h1>Supplier Management</h1>

          <p className="suppliers-description">
            Manage your hotel's suppliers and their contact information.
          </p>
        </div>

        {canManage && <button
          className="supplier-primary-btn"
          onClick={openAddForm}
        >
          + Add Supplier
        </button>}
      </header>

      <section className="supplier-summary">
        <div className="supplier-summary-card">
          <span>Total Suppliers</span>
          <strong>{suppliers.length}</strong>
        </div>

        <div className="supplier-summary-card">
          <span>Active Suppliers</span>
          <strong>
            {suppliers.filter((supplier) => supplier.active).length}
          </strong>
        </div>

        <div className="supplier-summary-card">
          <span>Inactive Suppliers</span>
          <strong>
            {suppliers.filter((supplier) => !supplier.active).length}
          </strong>
        </div>
      </section>

      {notice && (
        <div className="supplier-notice" role="status">
          {notice}
        </div>
      )}

      {error && (
        <div className="supplier-error" role="alert">
          {error}
        </div>
      )}

      {canManage && showForm && (
        <section className="supplier-form-card">
          <div className="supplier-form-heading">
            <div>
              <h2>
                {editingId !== null ? 'Edit Supplier' : 'Add New Supplier'}
              </h2>
              <p>Enter the supplier information below.</p>
            </div>

            <button
              type="button"
              className="supplier-close-btn"
              onClick={closeForm}
              aria-label="Close form"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="supplier-form-grid">
              <label>
                Supplier Name *
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter supplier name"
                  required
                />
              </label>

              <label>
                Email Address
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="supplier@example.com"
                />
              </label>

              <label>
                Phone Number
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                />
              </label>

              <label className="supplier-checkbox-label">
                <input
                  type="checkbox"
                  name="active"
                  checked={form.active}
                  onChange={handleChange}
                />
                Active Supplier
              </label>
            </div>

            <div className="supplier-form-actions">
              <button
                type="button"
                className="supplier-cancel-btn"
                onClick={closeForm}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="supplier-primary-btn"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingId !== null
                    ? 'Update Supplier'
                    : 'Save Supplier'}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="supplier-table-card">
        <div className="supplier-table-heading">
          <div>
            <h2>All Suppliers</h2>
            <p>Supplier records registered in HOVENTRA.</p>
          </div>

          <input
            className="supplier-search"
            type="search"
            placeholder="Search suppliers..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {loading ? (
          <div className="supplier-empty-state">
            Loading suppliers...
          </div>
        ) : filteredSuppliers.length === 0 ? (
          <div className="supplier-empty-state">
            <h3>No suppliers found</h3>
            <p>
              {search
                ? 'Try another search term.'
                : 'Add your first supplier to get started.'}
            </p>
          </div>
        ) : (
          <div className="supplier-table-wrapper">
            <table className="supplier-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Supplier Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredSuppliers.map((supplier) => (
                  <tr key={supplier.id}>
                    <td>#{supplier.id}</td>
                    <td className="supplier-name-cell">
                      {supplier.name}
                    </td>
                    <td>{supplier.email || '—'}</td>
                    <td>{supplier.phone || '—'}</td>
                    <td>
                      <span
                        className={`supplier-status ${
                          supplier.active ? 'active' : 'inactive'
                        }`}
                      >
                        {supplier.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="supplier-actions">
                        {canManage && <button
                          className="supplier-edit-btn"
                          onClick={() => openEditForm(supplier)}
                        >
                          Edit
                        </button>}

                        {canManage && <button
                          className="supplier-delete-btn"
                          onClick={() => setSupplierToDelete(supplier)}
                        >
                          Delete
                        </button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {canManage && supplierToDelete && (
        <div className="supplier-modal-overlay">
          <div
            className="supplier-confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
          >
            <div className="supplier-modal-icon">!</div>

            <h2 id="delete-modal-title">Delete Supplier?</h2>

            <p>
              Are you sure you want to delete{' '}
              <strong>{supplierToDelete.name}</strong>?
              This action cannot be undone.
            </p>

            <div className="supplier-modal-actions">
              <button
                className="supplier-cancel-btn"
                onClick={() => setSupplierToDelete(null)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                className="supplier-delete-btn"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

export default SuppliersPage

