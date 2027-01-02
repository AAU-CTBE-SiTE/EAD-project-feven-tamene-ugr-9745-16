import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import {
  getAllPurchaseRequests,
  getMyPurchaseRequests,
  getDepartmentPurchaseRequests,
  createPurchaseRequest,
  approvePurchaseRequest,
  rejectPurchaseRequest,
  getPurchaseRequestById,
} from '../services/purchaseRequestService'
import { getActiveItems } from '../services/itemService'
import './ProcurementPage.css'

function ProcurementPage() {
  const { user } = useAuth()

  const roles = user?.roles || []
  const isAdmin = roles.includes('ADMIN')
  const isProcurementOfficer = roles.includes('PROCUREMENT_OFFICER')
  const isDepartmentHead = roles.includes('DEPARTMENT_HEAD')
  const isStorekeeper = roles.includes('STOREKEEPER')
  const canCreateRequest = roles.includes('EMPLOYEE') && !isAdmin

  const canViewAll = isAdmin || isProcurementOfficer || isStorekeeper
  const canApproveAtStage = (request) =>
    !isAdmin && (
      (isDepartmentHead && request.status === 'PENDING_DEPARTMENT_HEAD') ||
      (isProcurementOfficer && request.status === 'PENDING_PROCUREMENT')
    )

  const [requests, setRequests] = useState([])
  const [items, setItems] = useState([])
  const [reason, setReason] = useState('')
  const [selectedItems, setSelectedItems] = useState([
    { itemId: '', quantity: 1, notes: '' },
  ])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [selectedRequest, setSelectedRequest] = useState(null)
  const [rejectionReasons, setRejectionReasons] = useState({})

  // Load purchase requests according to the user's role
  const loadRequests = useCallback(async () => {
    if (!user?.userId) {
      setError('Unable to identify the logged-in user.')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError('')

      let data

      if (canViewAll) {
        data = await getAllPurchaseRequests()
      } else if (isDepartmentHead) {
        data = await getDepartmentPurchaseRequests(user.departmentId)
      } else {
        data = await getMyPurchaseRequests(user.userId)
      }

      setRequests(data || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load purchase requests.'
      )
    } finally {
      setLoading(false)
    }
  }, [user, canViewAll, isDepartmentHead])

  // Load active inventory items
  const loadItems = useCallback(async () => {
    try {
      const data = await getActiveItems()
      setItems(data || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load active inventory items.'
      )
    }
  }, [])

  useEffect(() => {
    loadRequests()
    loadItems()
  }, [loadRequests, loadItems])

  // Handle changes to requested item fields
  const handleItemChange = (index, field, value) => {
    setSelectedItems((previous) =>
      previous.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    )
  }

  // Add another item row
  const addItemRow = () => {
    setSelectedItems((previous) => [
      ...previous,
      { itemId: '', quantity: 1, notes: '' },
    ])
  }

  // Remove an item row
  const removeItemRow = (index) => {
    setSelectedItems((previous) =>
      previous.length === 1
        ? previous
        : previous.filter((_, i) => i !== index)
    )
  }

  // Create a purchase request
  const handleCreateRequest = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!reason.trim()) {
      setError('Please enter a reason for this request.')
      return
    }

    if (
      selectedItems.some(
        (item) =>
          !item.itemId ||
          !Number.isInteger(Number(item.quantity)) ||
          Number(item.quantity) < 1
      )
    ) {
      setError('Select an item and enter a valid quantity for every row.')
      return
    }

    const requestData = {
      requesterId: user.userId,
      departmentId: user.departmentId,
      reason: reason.trim(),
      items: selectedItems.map((selected) => {
        const inventoryItem = items.find(
          (item) => item.id === Number(selected.itemId)
        )

        return {
          itemId: Number(selected.itemId),
          itemName: inventoryItem.name,
          requestedQuantity: Number(selected.quantity),
          notes: selected.notes.trim(),
        }
      }),
    }

    try {
      setSubmitting(true)

      await createPurchaseRequest(requestData)

      setSuccess('Purchase request created successfully.')
      setReason('')
      setSelectedItems([{ itemId: '', quantity: 1, notes: '' }])

      await loadRequests()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to create purchase request.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  // View individual request details
  const handleViewDetails = async (id) => {
    setError('')

    try {
      const data = await getPurchaseRequestById(id)
      setSelectedRequest(data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load request details.'
      )
    }
  }

  // Approve a purchase request
  const handleApprove = async (id) => {
    setError('')
    setSuccess('')

    try {
      await approvePurchaseRequest(id)
      setSuccess('Purchase request approved successfully.')
      setSelectedRequest(null)
      await loadRequests()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to approve this request.'
      )
    }
  }

  // Reject a purchase request
  const handleReject = async (id) => {
    const rejectionReason = rejectionReasons[id]?.trim()

    if (!rejectionReason) {
      setError('Please enter a rejection reason.')
      return
    }

    setError('')
    setSuccess('')

    try {
      await rejectPurchaseRequest(id, rejectionReason)

      setSuccess('Purchase request rejected successfully.')

      setRejectionReasons((previous) => ({
        ...previous,
        [id]: '',
      }))

      setSelectedRequest(null)
      await loadRequests()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to reject this request.'
      )
    }
  }
  return (
    <div className="procurement-page">

      {/* Page Header */}
      <div className="procurement-header">
        <div>
          <h1>Purchase Requests</h1>
          <p>Create and manage hotel purchase requests.</p>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="procurement-alert error">
          {error}
        </div>
      )}

      {success && (
        <div className="procurement-alert success">
          {success}
        </div>
      )}

      {/* Only employees can create purchase requests */}
      {canCreateRequest && <section className="procurement-card">
        <h2>Create Purchase Request</h2>

        <form onSubmit={handleCreateRequest}>
          <label htmlFor="request-reason">
            Request Reason
          </label>

          <textarea
            id="request-reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Explain why these items are needed..."
            maxLength={1000}
            required
          />

          <h3>Requested Items</h3>

          {selectedItems.map((item, index) => (
            <div className="request-item-row" key={index}>
              <div>
                <label htmlFor={`item-${index}`}>
                  Inventory Item
                </label>

                <select
                  id={`item-${index}`}
                  value={item.itemId}
                  onChange={(event) =>
                    handleItemChange(index, 'itemId', event.target.value)
                  }
                  required
                >
                  <option value="">Select an item</option>

                  {items.map((inventoryItem) => (
                    <option
                      key={inventoryItem.id}
                      value={inventoryItem.id}
                    >
                      {inventoryItem.name} ({inventoryItem.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor={`quantity-${index}`}>
                  Quantity
                </label>

                <input
                  id={`quantity-${index}`}
                  type="number"
                  min="1"
                  step="1"
                  value={item.quantity}
                  onChange={(event) =>
                    handleItemChange(index, 'quantity', event.target.value)
                  }
                  required
                />
              </div>

              <div>
                <label htmlFor={`notes-${index}`}>
                  Notes
                </label>

                <input
                  id={`notes-${index}`}
                  type="text"
                  maxLength={500}
                  value={item.notes}
                  onChange={(event) =>
                    handleItemChange(index, 'notes', event.target.value)
                  }
                  placeholder="Optional notes"
                />
              </div>

              <button
                type="button"
                className="remove-item-button"
                onClick={() => removeItemRow(index)}
                disabled={selectedItems.length === 1}
              >
                Remove
              </button>
            </div>
          ))}

          <button type="button" onClick={addItemRow}>
            + Add Another Item
          </button>

          <button
            type="submit"
            disabled={submitting || items.length === 0}
          >
            {submitting ? 'Submitting...' : 'Submit Purchase Request'}
          </button>
        </form>
      </section>}

      {/* Purchase Requests List */}
      <section className="procurement-card">
        <h2>Purchase Request List</h2>

        {loading ? (
          <p>Loading purchase requests...</p>
        ) : requests.length === 0 ? (
          <p>No purchase requests found.</p>
        ) : (
          <div className="requests-table-wrapper">
            <table className="requests-table">
              <thead>
                <tr>
                  <th>Request</th>
                  <th>Requester</th>
                  <th>Department</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Created At</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {requests.map((request) => (
                  <tr key={request.id}>
                    <td className="request-id">
                      #{request.id}
                    </td>

                    <td>{request.requesterId}</td>

                    <td>{request.departmentId ?? '—'}</td>

                    <td className="request-reason">
                      {request.reason || 'No reason provided'}
                    </td>

                    <td>
                      <span
                        className={`request-status status-${request.status?.toLowerCase()}`}
                      >
                        <span className="status-dot"></span>
                        {request.status}
                      </span>
                    </td>

                    <td className="request-date">
                      {request.createdAt
                        ? new Date(request.createdAt).toLocaleDateString()
                        : '—'}
                    </td>

                    <td>
                      <div className="request-actions">
                        <button
                          type="button"
                          className="action-details"
                          onClick={() => handleViewDetails(request.id)}
                        >
                          Details
                        </button>

                        {canApproveAtStage(request) && (
                          <div className="review-actions">
                            <button
                              type="button"
                              className="action-approve"
                              onClick={() => handleApprove(request.id)}
                            >
                              Approve
                            </button>

                            <input
                              type="text"
                              className="rejection-input"
                              placeholder="Rejection reason"
                              value={rejectionReasons[request.id] || ''}
                              onChange={(event) =>
                                setRejectionReasons((previous) => ({
                                  ...previous,
                                  [request.id]: event.target.value,
                                }))
                              }
                            />

                            <button
                              type="button"
                              className="action-reject"
                              onClick={() => handleReject(request.id)}
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {requests.length === 0 && (
                  <tr>
                    <td colSpan="7" className="empty-requests">
                      No purchase requests found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Purchase Request Details */}
      {selectedRequest && (
        <section className="procurement-card request-details">
          <div className="details-header">
            <div>
              <span className="details-eyebrow">
                PURCHASE REQUEST
              </span>

              <h2>Request #{selectedRequest.id}</h2>

              <p>Request information and submitted items</p>
            </div>

            <span
              className={`status-badge status-${selectedRequest.status?.toLowerCase()}`}
            >
              {selectedRequest.status}
            </span>
          </div>

          <div className="details-section">
            <h3>Request Information</h3>

            <div className="details-grid">
              <div className="details-field details-reason">
                <span>Reason</span>
                <strong>
                  {selectedRequest.reason || 'Not provided'}
                </strong>
              </div>

              <div className="details-field">
                <span>Requester ID</span>
                <strong>{selectedRequest.requesterId}</strong>
              </div>

              <div className="details-field">
                <span>Department ID</span>
                <strong>
                  {selectedRequest.departmentId ?? 'Not assigned'}
                </strong>
              </div>
            </div>
          </div>

          <div className="details-section">
            <h3>Approval Progress</h3>
            <div className="details-grid">
              <div className="details-field">
                <span>Department Head</span>
                <strong>
                  {selectedRequest.departmentHeadApprovedBy
                    ? `Approved by user #${selectedRequest.departmentHeadApprovedBy}`
                    : selectedRequest.status === 'PENDING_DEPARTMENT_HEAD'
                      ? 'Awaiting review'
                      : 'Not approved'}
                </strong>
                {selectedRequest.departmentHeadApprovedAt && (
                  <small>{new Date(selectedRequest.departmentHeadApprovedAt).toLocaleString()}</small>
                )}
              </div>
              <div className="details-field">
                <span>Procurement Officer</span>
                <strong>
                  {selectedRequest.procurementApprovedBy
                    ? `Approved by user #${selectedRequest.procurementApprovedBy}`
                    : selectedRequest.status === 'PENDING_PROCUREMENT'
                      ? 'Awaiting review'
                      : 'Not approved'}
                </strong>
                {selectedRequest.procurementApprovedAt && (
                  <small>{new Date(selectedRequest.procurementApprovedAt).toLocaleString()}</small>
                )}
              </div>
            </div>
          </div>

          {(selectedRequest.reviewedBy || selectedRequest.reviewedAt) && (
            <div className="details-section">
              <h3>Review Information</h3>

              <div className="details-grid">
                {selectedRequest.reviewedBy && (
                  <div className="details-field">
                    <span>Reviewed By</span>
                    <strong>{selectedRequest.reviewedBy}</strong>
                  </div>
                )}

                {selectedRequest.reviewedAt && (
                  <div className="details-field">
                    <span>Reviewed At</span>
                    <strong>
                      {new Date(selectedRequest.reviewedAt).toLocaleString()}
                    </strong>
                  </div>
                )}
              </div>
            </div>
          )}

          {selectedRequest.rejectionReason && (
            <div className="details-rejection">
              <strong>Rejection Reason</strong>
              <p>{selectedRequest.rejectionReason}</p>
            </div>
          )}

          <div className="details-section">
            <h3>Requested Items</h3>

            {selectedRequest.items?.length > 0 ? (
              <div className="details-items-table">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Item Name</th>
                      <th>Quantity</th>
                      <th>Notes</th>
                    </tr>
                  </thead>

                  <tbody>
                    {selectedRequest.items.map((item, index) => (
                      <tr key={item.id || index}>
                        <td>{index + 1}</td>
                        <td>{item.itemName}</td>
                        <td>{item.requestedQuantity}</td>
                        <td>{item.notes || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="details-empty">
                No items found for this request.
              </p>
            )}
          </div>

          <div className="details-footer">
            <button
              type="button"
              className="details-close-button"
              onClick={() => setSelectedRequest(null)}
            >
              Close Details
            </button>
          </div>
        </section>
      )}
    </div>
  )
}

export default ProcurementPage
