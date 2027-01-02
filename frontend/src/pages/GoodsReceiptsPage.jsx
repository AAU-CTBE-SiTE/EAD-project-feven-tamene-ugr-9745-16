import { useCallback, useEffect, useState } from 'react'
import { Navigate } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { getPurchaseOrders } from '../services/purchaseOrderService'
import { getItems } from '../services/itemService'
import { getGoodsReceipts, createGoodsReceipt } from '../services/goodsReceiptService'
import './GoodsReceiptsPage.css'

const EMPTY_LINE = { itemId: '', acceptedQty: 0, damagedQty: 0, missingQty: 0 }

function GoodsReceiptsPage() {
  const { user } = useAuth()
  const roles = user?.roles || []
  const canView = roles.some((role) => ['ADMIN', 'PROCUREMENT_OFFICER', 'STOREKEEPER'].includes(role))
  const canReceive = roles.includes('STOREKEEPER') && !roles.includes('ADMIN')
  const [orders, setOrders] = useState([])
  const [items, setItems] = useState([])
  const [receipts, setReceipts] = useState([])
  const [orderId, setOrderId] = useState('')
  const [lines, setLines] = useState([EMPTY_LINE])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [receiptData, orderData, itemData] = await Promise.all([
        getGoodsReceipts(),
        getPurchaseOrders(),
        canReceive ? getItems() : Promise.resolve([]),
      ])
      setReceipts(Array.isArray(receiptData) ? receiptData : [])
      setOrders(Array.isArray(orderData) ? orderData : [])
      setItems(Array.isArray(itemData) ? itemData : [])
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load goods receipt information.')
    } finally {
      setLoading(false)
    }
  }, [canReceive])

  useEffect(() => {
    if (canView) loadData()
  }, [canView, loadData])

  if (!canView) return <Navigate to="/dashboard" replace />

  const selectedOrder = orders.find((order) => String(order.id) === orderId)
  const orderItems = selectedOrder?.items || []

  const changeLine = (index, field, value) => {
    setLines((previous) => previous.map((line, i) => i === index ? { ...line, [field]: value } : line))
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    if (!orderId || !selectedOrder || lines.some((line) => !line.itemId ||
      Number(line.acceptedQty) < 0 || Number(line.damagedQty) < 0 ||
      Number(line.missingQty) < 0 ||
      Number(line.acceptedQty) + Number(line.damagedQty) + Number(line.missingQty) < 1)) {
      setError('Select a purchase order and record a valid quantity for every line.')
      return
    }

    const duplicateItem = new Set(lines.map((line) => String(line.itemId))).size !== lines.length
    if (duplicateItem) {
      setError('Each purchase order item can appear only once in a receipt.')
      return
    }

    const exceedsOrderedQuantity = lines.some((line) => {
      const orderLine = selectedOrder.items?.find((item) => item.itemId === Number(line.itemId))
      if (!orderLine) return true
      const previouslyReceived = receipts
        .filter((receipt) => receipt.orderId === Number(orderId) && receipt.itemId === Number(line.itemId))
        .reduce((total, receipt) => total + receipt.acceptedQty + receipt.damagedQty + receipt.missingQty, 0)
      const incoming = Number(line.acceptedQty) + Number(line.damagedQty) + Number(line.missingQty)
      return incoming > orderLine.quantity - previouslyReceived
    })
    if (exceedsOrderedQuantity) {
      setError('The received quantity cannot exceed the remaining quantity on the purchase order.')
      return
    }

    setSaving(true)
    try {
      await createGoodsReceipt({
        orderId: Number(orderId),
        items: lines.map((line) => ({
          itemId: Number(line.itemId),
          acceptedQty: Number(line.acceptedQty),
          damagedQty: Number(line.damagedQty),
          missingQty: Number(line.missingQty),
        })),
      })
      setNotice('Goods receipt recorded and accepted quantities added to inventory.')
      setOrderId('')
      setLines([EMPTY_LINE])
      await loadData()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to record goods receipt.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="goods-receipts-page">
      <header className="goods-receipts-header">
        <div>
          <p className="goods-receipts-eyebrow">STORE / RECEIVING</p>
          <h1>Goods Receipts</h1>
          <p>Record delivered goods, discrepancies, and accepted stock.</p>
        </div>
        <button type="button" onClick={loadData} disabled={loading}>Refresh</button>
      </header>
      {error && <div className="goods-receipts-alert error">{error}</div>}
      {notice && <div className="goods-receipts-alert success">{notice}</div>}

      {canReceive && (
        <section className="goods-receipts-card">
          <h2>Record Goods Receipt</h2>
          <form onSubmit={submit} className="goods-receipts-form">
            <label>Purchase order
              <select value={orderId} onChange={(event) => {
                setOrderId(event.target.value)
                setLines([EMPTY_LINE])
              }} required>
                <option value="">Select purchase order</option>
                {orders.filter((order) => !['COMPLETED', 'CANCELLED'].includes(order.status)).map((order) => (
                  <option key={order.id} value={order.id}>PO-{String(order.id).padStart(4, '0')} — {order.supplierName}</option>
                ))}
              </select>
            </label>
            {lines.map((line, index) => (
              <div className="goods-receipt-line" key={index}>
                <label>Item
                  <select value={line.itemId} onChange={(event) => changeLine(index, 'itemId', event.target.value)} required>
                    <option value="">Select item</option>
                    {orderItems.map((orderItem) => {
                      const inventoryItem = items.find((item) => item.id === orderItem.itemId)
                      return (
                        <option key={orderItem.itemId} value={orderItem.itemId}>
                          {orderItem.itemName || inventoryItem?.name || `Item #${orderItem.itemId}`}
                        </option>
                      )
                    })}
                  </select>
                </label>
                <label>Accepted
                  <input type="number" min="0" value={line.acceptedQty} onChange={(event) => changeLine(index, 'acceptedQty', event.target.value)} required />
                </label>
                <label>Damaged
                  <input type="number" min="0" value={line.damagedQty} onChange={(event) => changeLine(index, 'damagedQty', event.target.value)} required />
                </label>
                <label>Missing
                  <input type="number" min="0" value={line.missingQty} onChange={(event) => changeLine(index, 'missingQty', event.target.value)} required />
                </label>
                <button type="button" className="secondary" disabled={lines.length === 1}
                  onClick={() => setLines((previous) => previous.filter((_, i) => i !== index))}>Remove</button>
              </div>
            ))}
            <div className="goods-receipt-actions">
              <button type="button" className="secondary" onClick={() => setLines((previous) => [...previous, { ...EMPTY_LINE }])}>Add item</button>
              <button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Record Receipt'}</button>
            </div>
          </form>
        </section>
      )}

      <section className="goods-receipts-card">
        <h2>Receipt History</h2>
        {loading ? <p>Loading receipt history...</p> : receipts.length === 0 ? <p>No goods receipts recorded.</p> : (
          <div className="goods-receipts-table-wrap">
            <table>
              <thead><tr><th>Receipt</th><th>Purchase order</th><th>Item</th><th>Accepted</th><th>Damaged</th><th>Missing</th><th>Received at</th></tr></thead>
              <tbody>{receipts.map((receipt) => (
                <tr key={receipt.id}>
                  <td>GR-{String(receipt.id).padStart(4, '0')}</td>
                  <td>PO-{String(receipt.orderId).padStart(4, '0')}</td>
                  <td>{receipt.itemName}</td>
                  <td>{receipt.acceptedQty}</td>
                  <td>{receipt.damagedQty}</td>
                  <td>{receipt.missingQty}</td>
                  <td>{receipt.receivedAt ? new Date(receipt.receivedAt).toLocaleString() : '—'}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}

export default GoodsReceiptsPage
