
import { useCallback, useEffect, useState } from 'react'
import { Navigate } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { getAllPurchaseRequests } from '../services/purchaseRequestService'
import { getQuotationsByPurchaseRequest } from '../services/quotationService'
import {
  getPurchaseOrders,
  createPurchaseOrder,
} from '../services/purchaseOrderService'
import './PurchaseOrdersPage.css'

function PurchaseOrdersPage() {
  const { user } = useAuth()
  const roles = user?.roles || []

  const canView = roles.some((role) =>
    ['ADMIN', 'PROCUREMENT_OFFICER', 'STOREKEEPER'].includes(role)
  )

  const canCreate =
    roles.includes('PROCUREMENT_OFFICER') && !roles.includes('ADMIN')

  const [orders, setOrders] = useState([])
  const [approvedRequests, setApprovedRequests] = useState([])
  const [acceptedQuotes, setAcceptedQuotes] = useState([])

  const [selectedRequestId, setSelectedRequestId] = useState('')
  const [selectedQuoteId, setSelectedQuoteId] = useState('')
  const [selectedOrderId, setSelectedOrderId] = useState(null)

  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState('')
  const [notes, setNotes] = useState('')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [orderData, requestData] = await Promise.all([
        getPurchaseOrders(),
        canCreate ? getAllPurchaseRequests() : Promise.resolve([]),
      ])

      const safeOrders = Array.isArray(orderData) ? orderData : []

      setOrders(safeOrders)

      const requestsWithOrders = new Set(
        safeOrders.map((order) => order.purchaseRequestId)
      )

      setApprovedRequests(
        (Array.isArray(requestData) ? requestData : []).filter(
          (request) =>
            request.status === 'APPROVED' &&
            !requestsWithOrders.has(request.id)
        )
      )
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load purchase orders.'
      )
    } finally {
      setLoading(false)
    }
  }, [canCreate])

  useEffect(() => {
    if (canView) loadData()
  }, [canView, loadData])

  useEffect(() => {
    const loadQuotes = async () => {
      setAcceptedQuotes([])
      setSelectedQuoteId('')

      if (!selectedRequestId) return

      try {
        const data = await getQuotationsByPurchaseRequest(selectedRequestId)

        setAcceptedQuotes(
          (Array.isArray(data) ? data : []).filter(
            (quotation) => quotation.status === 'ACCEPTED'
          )
        )
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Unable to load accepted quotations.'
        )
      }
    }

    if (canCreate) loadQuotes()
  }, [selectedRequestId, canCreate])

  if (!canView) return <Navigate to="/dashboard" replace />

  const selectedQuote = acceptedQuotes.find(
    (quote) => String(quote.id) === selectedQuoteId
  )

  const toggleOrderDetails = (orderId) => {
    setSelectedOrderId((currentId) =>
      currentId === orderId ? null : orderId
    )
  }

  const handleCreate = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')

    if (!selectedRequestId || !selectedQuote) {
      setError('Select an approved request and an accepted quotation.')
      return
    }

    setSaving(true)

    try {
      await createPurchaseOrder({
        purchaseRequestId: Number(selectedRequestId),
        supplierId: selectedQuote.supplierId,
        supplierName: selectedQuote.supplierName,
        expectedDeliveryDate: expectedDeliveryDate || null,
        notes: notes.trim(),
        items: selectedQuote.items.map((item) => ({
          itemId: item.itemId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
      })

      setNotice('Purchase order created successfully.')
      setSelectedRequestId('')
      setSelectedQuoteId('')
      setAcceptedQuotes([])
      setExpectedDeliveryDate('')
      setNotes('')

      await loadData()
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to create purchase order.'
      )
    } finally {
      setSaving(false)
    }
  }

  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })

  return (
    <main className="purchase-orders-page">
      <header className="purchase-orders-header">
        <div>
          <p className="purchase-orders-eyebrow">
            PROCUREMENT / ORDER MANAGEMENT
          </p>
          <h1>Purchase Orders</h1>
          <p>
            Convert an approved request and accepted supplier quotation
            into a purchase order.
          </p>
        </div>

        <button type="button" onClick={loadData} disabled={loading}>
          Refresh
        </button>
      </header>

      {error && (
        <div className="purchase-orders-alert error">{error}</div>
      )}

      {notice && (
        <div className="purchase-orders-alert success">{notice}</div>
      )}

      {canCreate && (
        <section className="purchase-orders-card">
          <h2>Create Purchase Order</h2>

          <form onSubmit={handleCreate} className="purchase-orders-form">
            <label>
              Approved purchase request

              <select
                value={selectedRequestId}
                onChange={(event) =>
                  setSelectedRequestId(event.target.value)
                }
                required
              >
                <option value="">Select approved request</option>

                {approvedRequests.map((request) => (
                  <option key={request.id} value={request.id}>
                    Request #{request.id} — {request.reason}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Accepted supplier quotation

              <select
                value={selectedQuoteId}
                onChange={(event) =>
                  setSelectedQuoteId(event.target.value)
                }
                disabled={!selectedRequestId || acceptedQuotes.length === 0}
                required
              >
                <option value="">Select accepted quotation</option>

                {acceptedQuotes.map((quote) => (
                  <option key={quote.id} value={quote.id}>
                    {quote.quotationNumber} — {quote.supplierName} —{' '}
                    {formatAmount(quote.totalAmount)}
                  </option>
                ))}
              </select>
            </label>

            {selectedRequestId && acceptedQuotes.length === 0 && (
              <p className="purchase-orders-hint">
                No accepted quotation exists for this request yet.
              </p>
            )}

            {selectedQuote && (
              <div className="purchase-orders-quote-summary">
                <strong>Selected supplier:</strong>{' '}
                {selectedQuote.supplierName}

                <strong>Quotation total:</strong>{' '}
                {formatAmount(selectedQuote.totalAmount)}

                <strong>Items:</strong> {selectedQuote.items.length}
              </div>
            )}

            <label>
              Expected delivery date

              <input
                type="date"
                value={expectedDeliveryDate}
                onChange={(event) =>
                  setExpectedDeliveryDate(event.target.value)
                }
              />
            </label>

            <label>
              Notes

              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows="3"
                maxLength="1000"
              />
            </label>

            <button type="submit" disabled={saving || !selectedQuote}>
              {saving ? 'Creating...' : 'Create Purchase Order'}
            </button>
          </form>
        </section>
      )}

      <section className="purchase-orders-card">
        <h2>Purchase Order Register</h2>

        {loading ? (
          <p>Loading purchase orders...</p>
        ) : orders.length === 0 ? (
          <p className="purchase-orders-empty">
            No purchase orders have been created.
          </p>
        ) : (
          <div className="purchase-orders-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>PO #</th>
                  <th>Request</th>
                  <th>Supplier</th>
                  <th>Order date</th>
                  <th>Expected delivery</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => {
                  const isExpanded = selectedOrderId === order.id
                  const items = Array.isArray(order.items)
                    ? order.items
                    : []

                  return (
                    <>
                      <tr key={order.id}>
                        <td>
                          PO-{String(order.id).padStart(4, '0')}
                        </td>

                        <td>#{order.purchaseRequestId}</td>
                        <td>{order.supplierName}</td>
                        <td>{order.orderDate || '—'}</td>
                        <td>{order.expectedDeliveryDate || '—'}</td>
                        <td>{formatAmount(order.totalAmount)}</td>

                        <td>
                          <span
                            className={`purchase-order-status ${String(
                              order.status
                            ).toLowerCase()}`}
                          >
                            {order.status}
                          </span>
                        </td>

                        <td>
                          <button
                            type="button"
                            className="purchase-order-details-button"
                            onClick={() => toggleOrderDetails(order.id)}
                          >
                            {isExpanded ? 'Hide Details' : 'View Details'}
                          </button>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr key={`${order.id}-details`}>
                          <td colSpan="8">
                            <div className="purchase-order-details">
                              <h3>
                                PO-{String(order.id).padStart(4, '0')} — Items
                              </h3>

                              {items.length === 0 ? (
                                <p>
                                  No item details are available for this
                                  purchase order.
                                </p>
                              ) : (
                                <div className="purchase-order-items-table-wrap">
                                  <table className="purchase-order-items-table">
                                    <thead>
                                      <tr>
                                        <th>Item</th>
                                        <th>Quantity</th>
                                        <th>Unit Price</th>
                                        <th>Line Total</th>
                                      </tr>
                                    </thead>

                                    <tbody>
                                      {items.map((item) => (
                                        <tr key={item.id}>
                                          <td>{item.itemName || '—'}</td>
                                          <td>{item.quantity}</td>
                                          <td>
                                            {formatAmount(item.unitPrice)}
                                          </td>
                                          <td>
                                            {formatAmount(item.lineTotal)}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              )}

                              <div className="purchase-order-details-footer">
                                <strong>
                                  Order total: {formatAmount(order.totalAmount)}
                                </strong>

                                {order.notes && (
                                  <p>
                                    <strong>Notes:</strong> {order.notes}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}

export default PurchaseOrdersPage
