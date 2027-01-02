import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import {
  getAllQuotations,
  createQuotation,
  acceptQuotation,
  rejectQuotation,
} from '../services/quotationService'
import './QuotationsPage.css'

const createEmptyItem = () => ({
  itemId: '',
  itemName: '',
  quantity: 1,
  unitPrice: '',
})

function QuotationsPage() {
  const { user } = useAuth()

  const roles = user?.roles || []
  const isProcurementOfficer = roles.includes('PROCUREMENT_OFFICER') && !roles.includes('ADMIN')
  const canView = roles.includes('ADMIN') || isProcurementOfficer
  const canManage = isProcurementOfficer

  const [quotations, setQuotations] = useState([])
  const [items, setItems] = useState([createEmptyItem()])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [reviewTarget, setReviewTarget] = useState(null)
  const [reviewing, setReviewing] = useState(false)

  const [form, setForm] = useState({
    purchaseRequestId: '',
    supplierId: '',
    supplierName: '',
    quotationNumber: '',
    quotationDate: new Date().toISOString().slice(0, 10),
    validUntil: '',
    notes: '',
  })

  const loadQuotations = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const data = await getAllQuotations()
      setQuotations(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to load quotations.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadQuotations()
  }, [loadQuotations])

  const handleFormChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleItemChange = (index, field, value) => {
    setItems((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    )
  }

  const addItem = () => {
    setItems((prev) => [...prev, createEmptyItem()])
  }

  const removeItem = (index) => {
    setItems((prev) =>
      prev.length > 1
        ? prev.filter((_, i) => i !== index)
        : prev
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    const quotationData = {
      purchaseRequestId: Number(form.purchaseRequestId),
      supplierId: Number(form.supplierId),
      supplierName: form.supplierName.trim(),
      quotationNumber: form.quotationNumber.trim(),
      quotationDate: form.quotationDate,
      validUntil: form.validUntil || null,
      notes: form.notes.trim(),
      items: items.map((item) => ({
        itemId: Number(item.itemId),
        itemName: item.itemName.trim(),
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
      })),
    }

    if (
      !quotationData.purchaseRequestId ||
      !quotationData.supplierId ||
      !quotationData.supplierName ||
      !quotationData.quotationNumber
    ) {
      setError('Please complete all required quotation details.')
      return
    }

    if (
      items.some(
        (item) =>
          !item.itemId ||
          !item.itemName.trim() ||
          Number(item.quantity) < 1 ||
          item.unitPrice === '' ||
          Number(item.unitPrice) < 0
      )
    ) {
      setError('Please enter valid details for every quotation item.')
      return
    }

    setSaving(true)

    try {
      await createQuotation(quotationData)

      setSuccess('Quotation created successfully.')

      setForm({
        purchaseRequestId: '',
        supplierId: '',
        supplierName: '',
        quotationNumber: '',
        quotationDate: new Date().toISOString().slice(0, 10),
        validUntil: '',
        notes: '',
      })

      setItems([createEmptyItem()])
      await loadQuotations()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to create quotation.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleReview = async () => {
    if (!reviewTarget || reviewing) return

    const { id, action } = reviewTarget

    setError('')
    setSuccess('')
    setReviewing(true)

    try {
      if (action === 'ACCEPT') {
        await acceptQuotation(id)
        setSuccess('Quotation accepted successfully.')
      } else {
        await rejectQuotation(id)
        setSuccess('Quotation rejected successfully.')
      }

      setReviewTarget(null)
      await loadQuotations()
    } catch (err) {
      const message = err.response?.data?.message

      setError(
        typeof message === 'string'
          ? message
          : `Failed to ${action.toLowerCase()} quotation.`
      )
    } finally {
      setReviewing(false)
    }
  }

  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })

  if (!canView) {
    return (
      <div className="quotations-page">
        <div className="quotation-alert error">
          You do not have permission to view quotations.
        </div>
      </div>
    )
  }

  return (
    <div className="quotations-page">
      <div className="quotations-header">
        <div>
          <h1>Quotations</h1>
          <p>Manage supplier quotations and review submitted offers.</p>
        </div>

        <button
          type="button"
          className="quotation-refresh-btn"
          onClick={loadQuotations}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="quotation-alert error">{error}</div>
      )}

      {success && (
        <div className="quotation-alert success">{success}</div>
      )}

      {canManage && <section className="quotation-card">
        <h2>Create New Quotation</h2>

        <form onSubmit={handleSubmit}>
          <div className="quotation-form-grid">
            <div className="quotation-field">
              <label>Purchase Request ID *</label>
              <input
                type="number"
                name="purchaseRequestId"
                min="1"
                value={form.purchaseRequestId}
                onChange={handleFormChange}
                required
              />
            </div>

            <div className="quotation-field">
              <label>Supplier ID *</label>
              <input
                type="number"
                name="supplierId"
                min="1"
                value={form.supplierId}
                onChange={handleFormChange}
                required
              />
            </div>

            <div className="quotation-field">
              <label>Supplier Name *</label>
              <input
                type="text"
                name="supplierName"
                value={form.supplierName}
                onChange={handleFormChange}
                required
              />
            </div>

            <div className="quotation-field">
              <label>Quotation Number *</label>
              <input
                type="text"
                name="quotationNumber"
                value={form.quotationNumber}
                onChange={handleFormChange}
                required
              />
            </div>

            <div className="quotation-field">
              <label>Quotation Date *</label>
              <input
                type="date"
                name="quotationDate"
                value={form.quotationDate}
                onChange={handleFormChange}
                required
              />
            </div>

            <div className="quotation-field">
              <label>Valid Until</label>
              <input
                type="date"
                name="validUntil"
                value={form.validUntil}
                min={form.quotationDate}
                onChange={handleFormChange}
              />
            </div>
          </div>

          <div className="quotation-items-heading">
            <h3>Quotation Items</h3>

            <button
              type="button"
              className="quotation-add-btn"
              onClick={addItem}
            >
              + Add Item
            </button>
          </div>

          {items.map((item, index) => (
            <div className="quotation-item-row" key={index}>
              <div className="quotation-field">
                <label>Item ID *</label>
                <input
                  type="number"
                  min="1"
                  value={item.itemId}
                  onChange={(e) =>
                    handleItemChange(index, 'itemId', e.target.value)
                  }
                  required
                />
              </div>

              <div className="quotation-field">
                <label>Item Name *</label>
                <input
                  type="text"
                  value={item.itemName}
                  onChange={(e) =>
                    handleItemChange(index, 'itemName', e.target.value)
                  }
                  required
                />
              </div>

              <div className="quotation-field">
                <label>Quantity *</label>
                <input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(e) =>
                    handleItemChange(index, 'quantity', e.target.value)
                  }
                  required
                />
              </div>

              <div className="quotation-field">
                <label>Unit Price *</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={item.unitPrice}
                  onChange={(e) =>
                    handleItemChange(index, 'unitPrice', e.target.value)
                  }
                  required
                />
              </div>

              <button
                type="button"
                className="quotation-remove-btn"
                onClick={() => removeItem(index)}
                disabled={items.length === 1}
              >
                Remove
              </button>
            </div>
          ))}

          <div className="quotation-field quotation-notes">
            <label>Notes</label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleFormChange}
              rows="3"
              placeholder="Additional quotation information..."
            />
          </div>

          <button
            type="submit"
            className="quotation-submit-btn"
            disabled={saving}
          >
            {saving ? 'Creating...' : 'Create Quotation'}
          </button>
        </form>
      </section>}

      <section className="quotation-card">
        <h2>All Quotations</h2>

        {loading ? (
          <p>Loading quotations...</p>
        ) : quotations.length === 0 ? (
          <p className="quotation-empty">
            No quotations found.
          </p>
        ) : (
          <div className="quotation-table-wrapper">
            <table className="quotation-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Quotation No.</th>
                  <th>Purchase Request</th>
                  <th>Supplier</th>
                  <th>Date</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {quotations.map((quotation) => (
                  <tr key={quotation.id}>
                    <td>{quotation.id}</td>
                    <td>{quotation.quotationNumber}</td>
                    <td>{quotation.purchaseRequestId}</td>
                    <td>{quotation.supplierName}</td>
                    <td>{quotation.quotationDate}</td>
                    <td>{formatAmount(quotation.totalAmount)}</td>
                    <td>
                      <span
                        className={`quotation-status ${String(
                          quotation.status
                        ).toLowerCase()}`}
                      >
                        {quotation.status}
                      </span>
                    </td>
                    <td>
                      {!canManage ? (
                        <span className="quotation-no-action">View only</span>
                      ) : quotation.status === 'SUBMITTED' ? (
                        <div className="quotation-actions">
                          <button
                            type="button"
                            className="quotation-accept-btn"
                            onClick={() =>
                              setReviewTarget({
                                id: quotation.id,
                                action: 'ACCEPT',
                                quotationNumber: quotation.quotationNumber,
                              })
                            }
                          >
                            Accept
                          </button>

                          <button
                            type="button"
                            className="quotation-reject-btn"
                            onClick={() =>
                              setReviewTarget({
                                id: quotation.id,
                                action: 'REJECT',
                                quotationNumber: quotation.quotationNumber,
                              })
                            }
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="quotation-no-action">
                          Reviewed
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {reviewTarget && (
        <div
          className="quotation-modal-overlay"
          onClick={() => !reviewing && setReviewTarget(null)}
        >
          <div
            className="quotation-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`quotation-modal-icon ${
                reviewTarget.action === 'ACCEPT' ? 'accept' : 'reject'
              }`}
            >
              {reviewTarget.action === 'ACCEPT' ? '✓' : '✕'}
            </div>

            <h2>
              {reviewTarget.action === 'ACCEPT'
                ? 'Accept Quotation?'
                : 'Reject Quotation?'}
            </h2>

            <p>
              Are you sure you want to{' '}
              {reviewTarget.action === 'ACCEPT' ? 'accept' : 'reject'}{' '}
              <strong>{reviewTarget.quotationNumber}</strong>?
            </p>

            <div className="quotation-modal-actions">
              <button
                type="button"
                className="quotation-modal-cancel"
                onClick={() => setReviewTarget(null)}
                disabled={reviewing}
              >
                Cancel
              </button>

              <button
                type="button"
                className={`quotation-modal-confirm ${
                  reviewTarget.action === 'ACCEPT' ? 'accept' : 'reject'
                }`}
                onClick={handleReview}
                disabled={reviewing}
              >
                {reviewing
                  ? 'Processing...'
                  : reviewTarget.action === 'ACCEPT'
                    ? 'Yes, Accept'
                    : 'Yes, Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default QuotationsPage

