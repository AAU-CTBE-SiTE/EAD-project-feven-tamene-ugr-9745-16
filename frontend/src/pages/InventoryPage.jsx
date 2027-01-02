
import { useEffect, useMemo, useState } from 'react'
import {
  getItems,
  createItem,
  updateItem,
  deleteItem,
} from '../services/itemService'
import { getCategories } from '../services/categoryService'
import './InventoryPage.css'

const emptyForm = {
  name: '',
  categoryId: '',
  unit: '',
  quantityInStock: '',
  reorderLevel: '',
  active: true,
}

function InventoryPage() {
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const storedAuth = JSON.parse(
    sessionStorage.getItem('hoventra_auth') || '{}'
  )

  const roles = storedAuth.roles || []
  const canManage = roles.includes('STOREKEEPER') && !roles.includes('ADMIN')

  const loadData = async () => {
    try {
      setLoading(true)
      setError('')

      const [itemsData, categoriesData] = await Promise.all([
        getItems(),
        getCategories(),
      ])

      setItems(itemsData)
      setCategories(categoriesData)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load inventory data.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch = item.name
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesCategory =
        !categoryFilter ||
        String(item.category?.id) === categoryFilter

      return matchesSearch && matchesCategory
    })
  }, [items, search, categoryFilter])

  const lowStockCount = items.filter(
    (item) => item.quantityInStock <= item.reorderLevel
  ).length

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const payload = {
        name: form.name.trim(),
        category: { id: Number(form.categoryId) },
        unit: form.unit.trim(),
        quantityInStock: Number(form.quantityInStock),
        reorderLevel: Number(form.reorderLevel),
        active: form.active,
      }

      if (
        !payload.name ||
        !payload.category.id ||
        !payload.unit ||
        payload.quantityInStock < 0 ||
        payload.reorderLevel < 0
      ) {
        setError('Please enter valid item information.')
        return
      }

      if (editingId) {
        await updateItem(editingId, payload)
        setSuccess('Item updated successfully.')
      } else {
        await createItem(payload)
        setSuccess('Item created successfully.')
      }

      resetForm()
      await loadData()
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to save item.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (item) => {
    setEditingId(item.id)

    setForm({
      name: item.name || '',
      categoryId: String(item.category?.id || ''),
      unit: item.unit || '',
      quantityInStock: String(item.quantityInStock ?? 0),
      reorderLevel: String(item.reorderLevel ?? 0),
      active: item.active ?? true,
    })

    setError('')
    setSuccess('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) {
      return
    }

    try {
      setError('')
      setSuccess('')
      await deleteItem(id)
      setSuccess('Item deleted successfully.')
      await loadData()
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to delete item.'
      )
    }
  }

  if (loading) {
    return <div className="inventory-page">Loading inventory...</div>
  }

  return (
    <div className="inventory-page">
      <div className="inventory-header">
        <div>
          <h1>Inventory Management</h1>
          <p>Monitor and manage hotel stock levels.</p>
        </div>

        <button className="refresh-button" onClick={loadData}>
          Refresh
        </button>
      </div>

      <div className="inventory-stats">
        <div className="inventory-stat">
          <span>Total Items</span>
          <strong>{items.length}</strong>
        </div>

        <div className="inventory-stat">
          <span>Low Stock Items</span>
          <strong className="low-stock-number">{lowStockCount}</strong>
        </div>

        <div className="inventory-stat">
          <span>Active Items</span>
          <strong>{items.filter((item) => item.active).length}</strong>
        </div>
      </div>

      {error && <div className="inventory-alert error">{error}</div>}
      {success && <div className="inventory-alert success">{success}</div>}

      {canManage && (
        <section className="inventory-form-section">
          <h2>{editingId ? 'Edit Item' : 'Add New Item'}</h2>

          <form onSubmit={handleSubmit} className="inventory-form">
            <div className="form-field">
              <label>Item Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter item name"
                required
              />
            </div>

            <div className="form-field">
              <label>Category</label>
              <select
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
                required
              >
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label>Unit</label>
              <input
                name="unit"
                value={form.unit}
                onChange={handleChange}
                placeholder="e.g. kg, piece, box"
                required
              />
            </div>

            <div className="form-field">
              <label>Quantity in Stock</label>
              <input
                type="number"
                name="quantityInStock"
                min="0"
                value={form.quantityInStock}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label>Reorder Level</label>
              <input
                type="number"
                name="reorderLevel"
                min="0"
                value={form.reorderLevel}
                onChange={handleChange}
                required
              />
            </div>

            <label className="active-checkbox">
              <input
                type="checkbox"
                name="active"
                checked={form.active}
                onChange={handleChange}
              />
              Active item
            </label>

            <div className="inventory-form-actions">
              <button type="submit" disabled={saving}>
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Item'
                    : 'Add Item'}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="cancel-button"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>
      )}

      <section className="inventory-list-section">
        <div className="inventory-list-header">
          <h2>Inventory Items</h2>

          <div className="inventory-filters">
            <input
              type="search"
              placeholder="Search items..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="inventory-table-wrapper">
          <table className="inventory-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th>Unit</th>
                <th>Quantity</th>
                <th>Reorder Level</th>
                <th>Stock Status</th>
                <th>Active</th>
                {canManage && <th>Actions</th>}
              </tr>
            </thead>

            <tbody>
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={canManage ? 8 : 7}>
                    No inventory items found.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const isLowStock =
                    item.quantityInStock <= item.reorderLevel

                  return (
                    <tr key={item.id}>
                      <td>{item.name}</td>
                      <td>{item.category?.name || '-'}</td>
                      <td>{item.unit}</td>
                      <td>{item.quantityInStock}</td>
                      <td>{item.reorderLevel}</td>
                      <td>
                        <span
                          className={
                            isLowStock
                              ? 'stock-status low'
                              : 'stock-status normal'
                          }
                        >
                          {isLowStock ? 'Low Stock' : 'Normal'}
                        </span>
                      </td>
                      <td>{item.active ? 'Yes' : 'No'}</td>

                      {canManage && (
                        <td className="inventory-actions">
                          <button onClick={() => handleEdit(item)}>
                            Edit
                          </button>
                          <button
                            className="delete-button"
                            onClick={() => handleDelete(item.id)}
                          >
                            Delete
                          </button>
                        </td>
                      )}
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default InventoryPage
