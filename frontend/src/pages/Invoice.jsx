import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getOrder } from '../services/api';
import { FiPrinter, FiDownload, FiArrowLeft } from 'react-icons/fi';

export default function Invoice() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const printRef = useRef();

  useEffect(() => {
    getOrder(id)
      .then((res) => setOrder(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handlePrint = () => {
    const content = printRef.current;
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Invoice #${order.id} - Savoria</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Inter', system-ui, sans-serif; color: #1a1a1a; padding: 40px; }
            .invoice { max-width: 800px; margin: 0 auto; }
            .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; padding-bottom: 20px; border-bottom: 2px solid #059669; }
            .logo { font-size: 28px; font-weight: 700; color: #059669; }
            .logo-sub { font-size: 11px; color: #999; margin-top: 4px; }
            .invoice-title { text-align: right; }
            .invoice-title h2 { font-size: 24px; color: #059669; font-weight: 700; }
            .invoice-title p { font-size: 12px; color: #666; margin-top: 4px; }
            .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 30px; }
            .info-box h4 { font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: #999; margin-bottom: 8px; }
            .info-box p { font-size: 13px; color: #333; line-height: 1.6; }
            .info-box .value { font-weight: 600; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
            thead { background: #f8faf9; }
            th { text-align: left; padding: 12px 16px; font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: #999; font-weight: 600; border-bottom: 1px solid #eee; }
            td { padding: 14px 16px; font-size: 13px; border-bottom: 1px solid #f5f5f5; }
            .text-right { text-align: right; }
            .font-bold { font-weight: 600; }
            .summary { margin-left: auto; width: 280px; }
            .summary-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 13px; }
            .summary-row.discount { color: #059669; }
            .summary-total { display: flex; justify-content: space-between; padding: 14px 0; font-size: 18px; font-weight: 700; border-top: 2px solid #059669; margin-top: 6px; color: #059669; }
            .footer { margin-top: 50px; padding-top: 20px; border-top: 1px solid #eee; text-align: center; }
            .footer p { font-size: 11px; color: #aaa; line-height: 1.8; }
            .badge { display: inline-block; padding: 4px 12px; border-radius: 6px; font-size: 11px; font-weight: 600; }
            .badge-paid { background: #ecfdf5; color: #059669; }
            .badge-pending { background: #fffbeb; color: #d97706; }
            .gst-note { font-size: 11px; color: #999; margin-top: 16px; padding: 12px; background: #fafafa; border-radius: 8px; }
            @media print { body { padding: 20px; } }
          </style>
        </head>
        <body>${content.innerHTML}</body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50/50 p-8">
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="skeleton h-10 w-48 rounded-xl" />
          <div className="skeleton h-[600px] rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50/50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-2xl font-display font-bold text-dark mb-2">Order Not Found</p>
          <Link to="/orders" className="text-primary font-medium">Back to Orders</Link>
        </div>
      </div>
    );
  }

  const gstRate = 5;
  const baseAmount = (Number(order.subtotal) / (1 + gstRate / 100)).toFixed(2);
  const gstAmount = (Number(order.subtotal) - baseAmount).toFixed(2);
  const invoiceDate = new Date(order.created_at);
  const isPaid = order.payment_method !== 'cod' || order.status === 'delivered';

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Action Bar */}
        <div className="flex justify-between items-center mb-6">
          <Link to={-1} className="flex items-center gap-2 text-gray-500 hover:text-dark text-sm font-medium transition-colors">
            <FiArrowLeft className="w-4 h-4" /> Back
          </Link>
          <div className="flex gap-3">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 bg-gradient-to-r from-primary to-primary-dark text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:shadow-lg hover:shadow-primary/25 transition-all btn-glow"
            >
              <FiPrinter className="w-4 h-4" /> Print Invoice
            </button>
          </div>
        </div>

        {/* Invoice Content */}
        <div className="bg-white rounded-2xl border border-gray-100 p-8 md:p-12 shadow-sm" ref={printRef}>
          <div className="invoice">
            {/* Header */}
            <div className="header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '40px', paddingBottom: '20px', borderBottom: '2px solid #059669' }}>
              <div>
                <div className="logo" style={{ fontSize: '28px', fontWeight: 700, color: '#059669' }}>Savoria</div>
                <div className="logo-sub" style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                  123 Food Street, Connaught Place<br />
                  New Delhi - 110001<br />
                  Phone: +91 98765 43210<br />
                  GSTIN: 07AABCS1234D1Z5
                </div>
              </div>
              <div className="invoice-title" style={{ textAlign: 'right' }}>
                <h2 style={{ fontSize: '24px', color: '#059669', fontWeight: 700 }}>INVOICE</h2>
                <p style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                  Invoice No: <strong>INV-{String(order.id).padStart(5, '0')}</strong><br />
                  Date: {invoiceDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}<br />
                  Time: {invoiceDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>

            {/* Customer & Order Info */}
            <div className="info-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '30px' }}>
              <div className="info-box">
                <h4 style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px', color: '#999', marginBottom: '8px' }}>Bill To</h4>
                <p style={{ fontSize: '13px', color: '#333', lineHeight: 1.6 }}>
                  <span style={{ fontWeight: 600 }}>{order.user_full_name}</span><br />
                  {order.delivery_address}<br />
                  Phone: {order.phone}<br />
                  {order.user_email && <>Email: {order.user_email}</>}
                </p>
              </div>
              <div className="info-box" style={{ textAlign: 'right' }}>
                <h4 style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px', color: '#999', marginBottom: '8px' }}>Order Details</h4>
                <p style={{ fontSize: '13px', color: '#333', lineHeight: 1.6 }}>
                  Order ID: <span style={{ fontWeight: 600 }}>#{order.id}</span><br />
                  Payment: <span style={{ fontWeight: 600 }}>{order.payment_method === 'cod' ? 'Cash on Delivery' : order.payment_method === 'online' ? 'Online Payment' : 'Card Payment'}</span><br />
                  Status: <span
                    className={isPaid ? 'badge badge-paid' : 'badge badge-pending'}
                    style={{
                      display: 'inline-block', padding: '4px 12px', borderRadius: '6px',
                      fontSize: '11px', fontWeight: 600,
                      background: isPaid ? '#ecfdf5' : '#fffbeb',
                      color: isPaid ? '#059669' : '#d97706',
                    }}
                  >
                    {isPaid ? 'PAID' : 'UNPAID'}
                  </span>
                  {order.coupon_code && <><br />Coupon: <span style={{ fontWeight: 600 }}>{order.coupon_code}</span></>}
                </p>
              </div>
            </div>

            {/* Items Table */}
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '24px' }}>
              <thead>
                <tr style={{ background: '#f8faf9' }}>
                  <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px', color: '#999', fontWeight: 600, borderBottom: '1px solid #eee' }}>#</th>
                  <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px', color: '#999', fontWeight: 600, borderBottom: '1px solid #eee' }}>Item</th>
                  <th style={{ textAlign: 'right', padding: '12px 16px', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px', color: '#999', fontWeight: 600, borderBottom: '1px solid #eee' }}>Price</th>
                  <th style={{ textAlign: 'right', padding: '12px 16px', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px', color: '#999', fontWeight: 600, borderBottom: '1px solid #eee' }}>Qty</th>
                  <th style={{ textAlign: 'right', padding: '12px 16px', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px', color: '#999', fontWeight: 600, borderBottom: '1px solid #eee' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {order.items?.map((item, idx) => (
                  <tr key={item.id}>
                    <td style={{ padding: '14px 16px', fontSize: '13px', borderBottom: '1px solid #f5f5f5', color: '#999' }}>{idx + 1}</td>
                    <td style={{ padding: '14px 16px', fontSize: '13px', borderBottom: '1px solid #f5f5f5', fontWeight: 500 }}>{item.menu_item_name}</td>
                    <td style={{ padding: '14px 16px', fontSize: '13px', borderBottom: '1px solid #f5f5f5', textAlign: 'right' }}>₹{item.price}</td>
                    <td style={{ padding: '14px 16px', fontSize: '13px', borderBottom: '1px solid #f5f5f5', textAlign: 'right' }}>{item.quantity}</td>
                    <td style={{ padding: '14px 16px', fontSize: '13px', borderBottom: '1px solid #f5f5f5', textAlign: 'right', fontWeight: 600 }}>₹{item.subtotal}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Summary */}
            <div style={{ marginLeft: 'auto', width: '280px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: '13px' }}>
                <span style={{ color: '#666' }}>Subtotal</span>
                <span>₹{order.subtotal}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: '13px', color: '#666' }}>
                <span>Base Amount</span>
                <span>₹{baseAmount}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: '13px', color: '#666' }}>
                <span>GST ({gstRate}%)</span>
                <span>₹{gstAmount}</span>
              </div>
              {Number(order.discount) > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: '13px', color: '#059669' }}>
                  <span>Discount {order.coupon_code && `(${order.coupon_code})`}</span>
                  <span>-₹{order.discount}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', fontSize: '18px', fontWeight: 700, borderTop: '2px solid #059669', marginTop: '6px', color: '#059669' }}>
                <span>Total</span>
                <span>₹{order.total}</span>
              </div>
            </div>

            {/* GST Note */}
            <div style={{ fontSize: '11px', color: '#999', marginTop: '16px', padding: '12px', background: '#fafafa', borderRadius: '8px' }}>
              <strong>Note:</strong> GST is included in item prices. This invoice is computer-generated and does not require a physical signature.
            </div>

            {/* Notes */}
            {order.notes && (
              <div style={{ fontSize: '12px', color: '#666', marginTop: '12px', padding: '12px', background: '#fffbeb', borderRadius: '8px', border: '1px solid #fef3c7' }}>
                <strong>Order Notes:</strong> {order.notes}
              </div>
            )}

            {/* Footer */}
            <div style={{ marginTop: '50px', paddingTop: '20px', borderTop: '1px solid #eee', textAlign: 'center' }}>
              <p style={{ fontSize: '11px', color: '#aaa', lineHeight: 1.8 }}>
                Thank you for dining with <strong>Savoria</strong>!<br />
                123 Food Street, Connaught Place, New Delhi - 110001 | +91 98765 43210 | info@savoria.com
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
