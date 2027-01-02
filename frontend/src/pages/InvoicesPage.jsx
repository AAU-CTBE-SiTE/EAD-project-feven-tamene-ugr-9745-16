import { useCallback, useEffect, useState } from 'react'
import { Navigate } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { getPurchaseOrders } from '../services/purchaseOrderService'
import { getInvoices, createInvoice, updateInvoiceStatus } from '../services/invoiceService'
import './InvoicesPage.css'

function InvoicesPage() {
  const { user } = useAuth()
  const roles = user?.roles || []
  const canView = roles.some((role) => ['ADMIN', 'PROCUREMENT_OFFICER', 'STOREKEEPER'].includes(role))
  const canManage = roles.includes('PROCUREMENT_OFFICER') && !roles.includes('ADMIN')
  const [invoices, setInvoices] = useState([])
  const [orders, setOrders] = useState([])
  const [form, setForm] = useState({
    purchaseOrderId: '',
    invoiceNumber: '',
    invoiceDate: new Date().toISOString().slice(0, 10),
    dueDate: '',
    amount: '',
    notes: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [invoiceData, orderData] = await Promise.all([getInvoices(), getPurchaseOrders()])
      setInvoices(Array.isArray(invoiceData) ? invoiceData : [])
      setOrders(Array.isArray(orderData) ? orderData : [])
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load invoices.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (canView) loadData()
  }, [canView, loadData])

  if (!canView) return <Navigate to="/dashboard" replace />

  const selectedOrder = orders.find((order) => String(order.id) === form.purchaseOrderId)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    if (!selectedOrder || !form.invoiceNumber.trim() || Number(form.amount) <= 0) {
      setError('Select a purchase order and enter valid invoice details.')
      return
    }
    setSaving(true)
    try {
      await createInvoice({
        purchaseOrderId: selectedOrder.id,
        invoiceNumber: form.invoiceNumber.trim(),
        supplierId: selectedOrder.supplierId,
        supplierName: selectedOrder.supplierName,
        invoiceDate: form.invoiceDate,
        dueDate: form.dueDate || null,
        amount: Number(form.amount),
        notes: form.notes.trim(),
      })
      setNotice('Invoice recorded successfully.')
      setForm({
        purchaseOrderId: '',
        invoiceNumber: '',
        invoiceDate: new Date().toISOString().slice(0, 10),
        dueDate: '',
        amount: '',
        notes: '',
      })
      await loadData()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to record invoice.')
    } finally {
      setSaving(false)
    }
  }

  const changeStatus = async (invoice, status) => {
    setError('')
    setNotice('')
    try {
      await updateInvoiceStatus(invoice.id, status)
      setNotice(`Invoice ${invoice.invoiceNumber} updated to ${status}.`)
      await loadData()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update invoice status.')
    }
  }

  const money = (value) => Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  })

  return (
    <main className="invoices-page">
      <header className="invoices-header">
        <div>
          <p className="invoices-eyebrow">PROCUREMENT / FINANCIAL TRACKING</p>
          <h1>Invoices</h1>
          <p>Record supplier invoices and track verification, payment, and overdue status.</p>
        </div>
        <button type="button" onClick={loadData} disabled={loading}>Refresh</button>
      </header>
      {error && <div className="invoices-alert error">{error}</div>}
      {notice && <div className="invoices-alert success">{notice}</div>}

      {canManage && (
        <section className="invoices-card">
          <h2>Record Supplier Invoice</h2>
          <form onSubmit={submit} className="invoices-form">
            <label>Purchase order
              <select value={form.purchaseOrderId} onChange={(event) => setForm((prev) => ({ ...prev, purchaseOrderId: event.target.value }))} required>
                <option value="">Select purchase order</option>
                {orders.filter((order) => order.status !== 'CANCELLED').map((order) => (
                  <option key={order.id} value={order.id}>PO-{String(order.id).padStart(4, '0')} — {order.supplierName}</option>
                ))}
              </select>
            </label>
            <label>Supplier
              <input value={selectedOrder?.supplierName || ''} readOnly placeholder="Selected from purchase order" />
            </label>
            <label>Invoice number
              <input value={form.invoiceNumber} onChange={(event) => setForm((prev) => ({ ...prev, invoiceNumber: event.target.value }))} required maxLength="100" />
            </label>
            <label>Invoice date
              <input type="date" value={form.invoiceDate} onChange={(event) => setForm((prev) => ({ ...prev, invoiceDate: event.target.value }))} required />
            </label>
            <label>Due date
              <input type="date" value={form.dueDate} onChange={(event) => setForm((prev) => ({ ...prev, dueDate: event.target.value }))} />
            </label>
            <label>Invoice amount
              <input type="number" min="0.01" step="0.01" value={form.amount} onChange={(event) => setForm((prev) => ({ ...prev, amount: event.target.value }))} required />
            </label>
            <label className="invoice-notes">Notes
              <textarea rows="2" maxLength="1000" value={form.notes} onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))} />
            </label>
            <button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Record Invoice'}</button>
          </form>
        </section>
      )}

      <section className="invoices-card">
        <h2>Invoice Register</h2>
        {loading ? <p>Loading invoices...</p> : invoices.length === 0 ? <p>No invoices recorded.</p> : (
          <div className="invoices-table-wrap">
            <table>
              <thead><tr><th>Invoice</th><th>PO</th><th>Supplier</th><th>Invoice date</th><th>Due date</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{invoices.map((invoice) => {
                const status = invoice.status
                return (
                  <tr key={invoice.id}>
                    <td>{invoice.invoiceNumber}</td>
                    <td>PO-{String(invoice.purchaseOrderId).padStart(4, '0')}</td>
                    <td>{invoice.supplierName}</td>
                    <td>{invoice.invoiceDate}</td>
                    <td>{invoice.dueDate || '—'}</td>
                    <td>{money(invoice.amount)}</td>
                    <td><span className={`invoice-status ${status.toLowerCase()}`}>{status}</span></td>
                    <td>
                      {canManage && status === 'RECEIVED' && <button type="button" onClick={() => changeStatus(invoice, 'VERIFIED')}>Verify</button>}
                      {canManage && ['VERIFIED', 'OVERDUE'].includes(status) && <button type="button" onClick={() => changeStatus(invoice, 'PAID')}>Mark Paid</button>}
                      {canManage && !['PAID', 'CANCELLED'].includes(status) && <button type="button" className="secondary" onClick={() => changeStatus(invoice, 'CANCELLED')}>Cancel</button>}
                      {!canManage && '—'}
                    </td>
                  </tr>
                )
              })}</tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}

export default InvoicesPage
