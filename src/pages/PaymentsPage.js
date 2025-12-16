import { useEffect, useState } from 'react';
import { useApi } from '../hooks/useApi';
import DataTable from '../components/DataTable';
import Field from '../components/Field';
import SelectField from '../components/SelectField';
import Modal from '../components/Modal';

const PAYMENT_METHODS = [
  'MTN_MOMO',
  'AIRTEL_MONEY',
  'CARD',
  'CASH',
  'BANK_TRANSFER',
];

const PAYMENT_STATUSES = [
  'PENDING',
  'COMPLETED',
  'FAILED',
  'CANCELLED',
  'REFUNDED',
];

export default function PaymentsPage() {
  const { call, busy } = useApi();
  const [payments, setPayments] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [form, setForm] = useState({
    bookingId: '',
    amount: '',
    method: 'MTN_MOMO',
    status: 'PENDING',
  });
  const [editing, setEditing] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchPayments = async () => {
    const data = await call('All payments', '/payments/getAllPayments');
    if (data) setPayments(data);
  };

  const fetchBookings = async () => {
    setLoadingBookings(true);
    const data = await call('All bookings', '/booking/allBookings');
    if (data) setBookings(data);
    setLoadingBookings(false);
  };

  useEffect(() => {
    fetchPayments();
    fetchBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async () => {
    if (!form.bookingId || !form.amount) {
      alert('Please fill in all required fields');
      return;
    }

    if (editing) {
      await call('Update payment', `/payments/updatePayment/${editing}`, {
        method: 'PUT',
        query: form.bookingId ? { bookingId: form.bookingId } : {},
        data: { amount: form.amount, method: form.method, status: form.status },
      });
    } else {
      // Validate amount is a valid number
      const amountNum = Number(form.amount);
      if (isNaN(amountNum) || amountNum <= 0) {
        alert('Please enter a valid amount greater than 0');
        return;
      }
      
      await call('Add payment', '/payments/addPayment', {
        method: 'POST',
        query: { bookingId: form.bookingId },
        data: { 
          amount: String(form.amount), // Ensure it's a string as backend expects
          method: form.method, 
          status: form.status 
        },
      });
    }

    setForm({ bookingId: '', amount: '', method: 'MTN_MOMO', status: 'PENDING' });
    setEditing(null);
    setIsModalOpen(false);
    fetchPayments();
  };

  const handleEdit = (payment) => {
    setEditing(payment.id);
    setForm({
      bookingId: payment.booking?.id || '',
      amount: payment.amount || '',
      method: payment.method || 'MTN_MOMO',
      status: payment.status || 'PENDING',
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (payment) => {
    if (!payment.id) return;
    if (window.confirm('Delete this payment record?')) {
      await call('Delete payment', `/payments/delete/${payment.id}`, { method: 'DELETE' });
      fetchPayments();
    }
  };

  const handleAdd = () => {
    setEditing(null);
    setForm({ bookingId: '', amount: '', method: 'MTN_MOMO', status: 'PENDING' });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditing(null);
    setForm({ bookingId: '', amount: '', method: 'MTN_MOMO', status: 'PENDING' });
  };

  return (
    <>
      <header className="hero">
        <div className="hero-content">
          <p className="eyebrow">Payments</p>
          <h1>Payment Management</h1>
          <p className="muted">Process and track payments for bookings. Link payments to bookings via booking selection.</p>
        </div>
        <div className="hero-meta">
          <span className="chip">Total: {payments.length}</span>
        </div>
      </header>

      {/* Action Bar */}
      <div className="page-actions">
        <button onClick={handleAdd} className="btn-primary">
          + Add Payment
        </button>
        <button className="ghost" onClick={fetchPayments} disabled={busy}>
          Refresh
        </button>
      </div>

      {/* Create/Update Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editing ? 'Edit Payment' : 'Add New Payment'}
      >
        <div className="modal-form">
          <div className="subgrid">
            <SelectField
              label="Booking"
              value={form.bookingId}
              onChange={(v) => setForm({ ...form, bookingId: v })}
              options={bookings.map((b) => ({
                value: b.id,
                label: `${b.showTime || 'Booking'} - ${b.paymentStatus || 'N/A'}`,
              }))}
              placeholder="Select a booking"
              loading={loadingBookings}
            />
            <Field
              label="Amount"
              value={form.amount}
              onChange={(v) => setForm({ ...form, amount: v })}
              type="number"
              placeholder="Amount in RWF"
              required
            />
            <SelectField
              label="Payment Method"
              value={form.method}
              onChange={(v) => setForm({ ...form, method: v })}
              options={PAYMENT_METHODS}
            />
            <SelectField
              label="Payment Status"
              value={form.status}
              onChange={(v) => setForm({ ...form, status: v })}
              options={PAYMENT_STATUSES}
            />
          </div>
          <div className="actions" style={{ marginTop: '1.5rem' }}>
            <button onClick={handleSave} disabled={busy || !form.bookingId || !form.amount}>
              {editing ? 'Update Payment' : 'Create Payment'}
            </button>
            <button className="ghost" onClick={handleCloseModal}>
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Data Table */}
      <DataTable
        title="All Payments"
        data={payments}
        columns={[
          { key: 'amount', label: 'Amount' },
          { key: 'method', label: 'Method' },
          { key: 'status', label: 'Status' },
          { key: 'id', label: 'Payment ID', searchable: false },
        ]}
        actions={(row) => (
          <>
            <button className="action-btn action-btn-edit" onClick={() => handleEdit(row)}>
              Edit
            </button>
            <button className="action-btn action-btn-delete" onClick={() => handleDelete(row)}>
              Delete
            </button>
          </>
        )}
      />
    </>
  );
}
