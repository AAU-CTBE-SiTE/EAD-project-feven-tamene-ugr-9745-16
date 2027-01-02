import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../services/categoryService'
import './CategoriesPage.css'

function CategoriesPage() {
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [categoryName, setCategoryName] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [categoryToDelete, setCategoryToDelete] = useState(null)

  const auth = useMemo(() => {
    try {
      return JSON.parse(sessionStorage.getItem('hoventra_auth') || '{}')
    } catch {
      return {}
    }
  }, [])

  const roles = auth.roles || auth.user?.roles || []

  const canManage =
    roles.includes('STOREKEEPER') && !roles.includes('ADMIN')

  const loadCategories = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await getCategories()
      const data = response?.data ?? response

      setCategories(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not load categories. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCategories()
  }, [loadCategories])

  const filteredCategories = categories.filter((category) =>
    category.name?.toLowerCase().includes(search.toLowerCase())
  )

  const resetForm = () => {
    setCategoryName('')
    setEditingId(null)
    setShowForm(false)
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const name = categoryName.trim()

    if (!name) {
      setError('Please enter a category name.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      if (editingId) {
        await updateCategory(editingId, { name })
        setSuccess('Category updated successfully.')
      } else {
        await createCategory({ name })
        setSuccess('Category created successfully.')
      }

      resetForm()
      await loadCategories()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to save category. Check whether the name already exists.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (category) => {
    setEditingId(category.id)
    setCategoryName(category.name)
    setShowForm(true)
    setError('')
    setSuccess('')
  }

  const handleDelete = async () => {
    if (!categoryToDelete || deleting) return

    setDeleting(true)
    setError('')
    setSuccess('')

    try {
      await deleteCategory(categoryToDelete.id)

      setCategoryToDelete(null)
      setSuccess('Category deleted successfully.')

      await loadCategories()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to delete category. It may be used by existing inventory items.'
      )
      setCategoryToDelete(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="categories-page">

      {/* Page Header */}
      <div className="categories-heading">
        <div>
          <h1>Categories</h1>
          <p>Organize and manage your inventory categories.</p>
        </div>

        <div className="categories-heading-actions">
          <button
            className="category-refresh-btn"
            onClick={loadCategories}
            disabled={loading}
          >
            ↻ Refresh
          </button>

          {canManage && (
            <button
              className="category-add-btn"
              onClick={() => {
                setEditingId(null)
                setCategoryName('')
                setShowForm(!showForm)
                setError('')
                setSuccess('')
              }}
            >
              + Add Category
            </button>
          )}
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="category-alert error">
          {error}
        </div>
      )}

      {success && (
        <div className="category-alert success">
          {success}
        </div>
      )}

      {/* Statistics */}
      <div className="category-stats">
        <div className="category-stat-card">
          <span>Total Categories</span>
          <strong>{categories.length}</strong>
        </div>

        <div className="category-stat-card">
          <span>Search Results</span>
          <strong>{filteredCategories.length}</strong>
        </div>
      </div>

      {/* Add/Edit Form */}
      {canManage && showForm && (
        <div className="category-form-card">
          <h2>
            {editingId ? 'Edit Category' : 'Add New Category'}
          </h2>

          <form onSubmit={handleSubmit}>
            <label htmlFor="categoryName">
              Category Name
            </label>

            <input
              id="categoryName"
              type="text"
              placeholder="Enter category name"
              value={categoryName}
              onChange={(event) =>
                setCategoryName(event.target.value)
              }
              maxLength={100}
              required
            />

            <div className="category-form-actions">
              <button type="submit" disabled={saving}>
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Category'
                    : 'Create Category'}
              </button>

              <button
                type="button"
                className="category-cancel-btn"
                onClick={resetForm}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Category List */}
      <div className="category-list-card">
        <div className="category-list-heading">
          <div>
            <h2>All Categories</h2>
            <p>View and manage available categories.</p>
          </div>

          <input
            className="category-search"
            type="search"
            placeholder="Search categories..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </div>

        {loading ? (
          <div className="category-empty">
            Loading categories...
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="category-empty">
            <strong>No categories found.</strong>
            <p>
              {search
                ? 'Try a different search term.'
                : 'Add a category to organize your inventory items.'}
            </p>
          </div>
        ) : (
          <div className="category-table-wrapper">
            <table className="category-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Category Name</th>
                  {canManage && <th>Actions</th>}
                </tr>
              </thead>

              <tbody>
                {filteredCategories.map((category) => (
                  <tr key={category.id}>
                    <td>#{category.id}</td>

                    <td className="category-name-cell">
                      {category.name}
                    </td>

                    {canManage && (
                      <td>
                        <div className="category-row-actions">
                          <button
                            className="category-edit-btn"
                            onClick={() => handleEdit(category)}
                          >
                            Edit
                          </button>

                          <button
                            className="category-delete-btn"
                            onClick={() =>
                              setCategoryToDelete(category)
                            }
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Custom Delete Confirmation Modal */}
      {categoryToDelete && (
        <div className="category-modal-overlay">
          <div
            className="category-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-modal-title"
          >
            <div className="category-modal-icon">
              !
            </div>

            <h2 id="category-modal-title">
              Delete Category?
            </h2>

            <p>
              Are you sure you want to delete{' '}
              <strong>{categoryToDelete.name}</strong>?
              This action cannot be undone.
            </p>

            <div className="category-modal-actions">
              <button
                className="category-modal-cancel"
                onClick={() => setCategoryToDelete(null)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                className="category-modal-confirm"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default CategoriesPage

