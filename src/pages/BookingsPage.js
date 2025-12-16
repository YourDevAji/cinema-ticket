import { useEffect, useState } from 'react';
import { useApi } from '../hooks/useApi';
import DataTable from '../components/DataTable';
import Field from '../components/Field';
import SelectField from '../components/SelectField';
import Modal from '../components/Modal';
import LocationSelector from '../components/LocationSelector';

const PAYMENT_STATUSES = ['PENDING', 'COMPLETED', 'FAILED', 'CANCELLED'];

export default function BookingsPage() {
  const { call, busy } = useApi();
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [form, setForm] = useState({
    userId: '',
    locationId: '',
    showTime: '',
    paymentStatus: 'PENDING',
    seatNumber: '',
    rowNumber: '',
    availableSeats: true,
  });
  const [editing, setEditing] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchBookings = async () => {
    const data = await call('All bookings', '/booking/allBookings');
    if (data) setBookings(data);
  };

  const fetchUsers = async () => {
    setLoadingUsers(true);
    const data = await call('All users', '/users/all');
    if (data) setUsers(data);
    setLoadingUsers(false);
  };

  useEffect(() => {
    fetchBookings();
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async () => {
    // Validate all required fields
    if (!form.userId || !form.showTime) {
      alert('Please fill in all required fields');
      return;
    }
    
    // Validate seat numbers - ensure they are valid numbers > 0
    const seatNum = Number(form.seatNumber);
    const rowNum = Number(form.rowNumber);
    if (!form.seatNumber || !form.rowNumber || isNaN(seatNum) || isNaN(rowNum) || seatNum <= 0 || rowNum <= 0) {
      alert('Please enter valid seat number and row number (must be greater than 0)');
      return;
    }

    // Convert datetime-local format (YYYY-MM-DDTHH:MM) to backend format (YYYY-MM-DD HH:MM:SS)
    let showTimeFormatted = form.showTime;
    if (form.showTime && form.showTime.includes('T')) {
      const [datePart, timePart] = form.showTime.split('T');
      showTimeFormatted = `${datePart} ${timePart}:00`;
    }

    const payload = {
      showTime: showTimeFormatted,
      paymentStatus: form.paymentStatus,
      seatModel: {
        seatNumber: seatNum,
        rowNumber: rowNum,
        availableSeats: form.availableSeats,
      },
    };

    if (editing) {
      await call('Update booking', `/booking/updateBooking/${editing}`, {
        method: 'PUT',
        data: payload,
      });
    } else {
      await call('Create booking', '/booking/saveBooking', {
        method: 'POST',
        query: { userId: form.userId },
        data: payload,
      });
      
      // Update user's location if locationId is provided
      if (form.locationId) {
        const selectedUser = users.find((u) => u.id === form.userId);
        if (selectedUser) {
          await call('Update user location', `/users/update/${form.userId}`, {
            method: 'PUT',
            data: {
              ...selectedUser,
              location: { id: form.locationId },
            },
          });
        }
      }
    }

    setForm({
      userId: '',
      locationId: '',
      showTime: '',
      paymentStatus: 'PENDING',
      seatNumber: '',
      rowNumber: '',
      availableSeats: true,
    });
    setEditing(null);
    setIsModalOpen(false);
    fetchBookings();
    fetchUsers(); // Refresh users to get updated location
  };

  const handleEdit = (booking) => {
    setEditing(booking.id);
    // Convert showTime to datetime-local format if it exists
    let showTimeValue = '';
    if (booking.showTime) {
      try {
        const date = new Date(booking.showTime);
        if (!isNaN(date.getTime())) {
          showTimeValue = date.toISOString().slice(0, 16);
        } else {
          // Try parsing as YYYY-MM-DD HH:MM:SS
          const parts = booking.showTime.split(' ');
          if (parts.length === 2) {
            showTimeValue = `${parts[0]}T${parts[1]}`;
          } else {
            showTimeValue = booking.showTime;
          }
        }
      } catch (e) {
        showTimeValue = booking.showTime;
      }
    }
    setForm({
      userId: booking.user?.id || '',
      locationId: booking.user?.location?.id || '',
      showTime: showTimeValue,
      paymentStatus: booking.paymentStatus || 'PENDING',
      seatNumber: booking.seatModel?.seatNumber || '',
      rowNumber: booking.seatModel?.rowNumber || '',
      availableSeats: booking.seatModel?.availableSeats ?? true,
    });
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditing(null);
    setForm({ userId: '', locationId: '', showTime: '', paymentStatus: 'PENDING', seatNumber: '', rowNumber: '', availableSeats: true });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditing(null);
    setForm({ userId: '', locationId: '', showTime: '', paymentStatus: 'PENDING', seatNumber: '', rowNumber: '', availableSeats: true });
  };

  const handleDelete = async (booking) => {
    if (!booking.id) return;
    if (window.confirm('Delete this booking?')) {
      await call('Delete booking', `/booking/delete/${booking.id}`, { method: 'DELETE' });
      fetchBookings();
    }
  };

  return (
    <>
      <header className="hero">
        <div className="hero-content">
          <p className="eyebrow">Bookings</p>
          <h1>Booking Management</h1>
          <p className="muted">Create and manage cinema bookings. Link users with seats and track payment status.</p>
        </div>
        <div className="hero-meta">
          <span className="chip">Total: {bookings.length}</span>
        </div>
      </header>

      {/* Action Bar */}
      <div className="page-actions">
        <button onClick={handleAdd} className="btn-primary">
          + Add Booking
        </button>
        <button className="ghost" onClick={fetchBookings} disabled={busy}>
          Refresh
        </button>
      </div>

      {/* Create/Update Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editing ? 'Edit Booking' : 'Add New Booking'}
        size="large"
      >
        <div className="modal-form">
          <div className="subgrid">
            <SelectField
              label="User"
              value={form.userId}
              onChange={(v) => {
                const selectedUser = users.find((u) => u.id === v);
                setForm({ ...form, userId: v, locationId: selectedUser?.location?.id || '' });
              }}
              options={users.map((u) => ({ value: u.id, label: `${u.names || u.email} (${u.email})` }))}
              placeholder="Select a user"
              loading={loadingUsers}
            />
            <LocationSelector
              label="Location"
              value={form.locationId}
              onChange={(v) => setForm({ ...form, locationId: v })}
            />
            <Field
              label="Show Time"
              type="datetime-local"
              value={form.showTime}
              onChange={(v) => setForm({ ...form, showTime: v })}
              required
            />
            <SelectField
              label="Payment Status"
              value={form.paymentStatus}
              onChange={(v) => setForm({ ...form, paymentStatus: v })}
              options={PAYMENT_STATUSES}
            />
            <Field
              label="Seat Number"
              value={form.seatNumber}
              onChange={(v) => setForm({ ...form, seatNumber: v })}
              type="number"
              placeholder="Seat number"
              required
            />
            <Field
              label="Row Number"
              value={form.rowNumber}
              onChange={(v) => setForm({ ...form, rowNumber: v })}
              type="number"
              placeholder="Row number"
              required
            />
            <label className="toggle">
              <input
                type="checkbox"
                checked={form.availableSeats}
                onChange={(e) => setForm({ ...form, availableSeats: e.target.checked })}
              />
              <span>Seat Available</span>
            </label>
          </div>
          <div className="actions" style={{ marginTop: '1.5rem' }}>
            <button 
              onClick={handleSave} 
              disabled={busy || !form.userId || !form.showTime || !form.seatNumber || !form.rowNumber}
            >
              {editing ? 'Update Booking' : 'Create Booking'}
            </button>
            <button className="ghost" onClick={handleCloseModal}>
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Data Table */}
      <DataTable
        title="All Bookings"
        data={bookings}
        columns={[
          { key: 'showTime', label: 'Show Time' },
          { key: 'paymentStatus', label: 'Payment Status' },
          {
            key: 'userName',
            label: 'User',
            render: (row) => {
              if (!row.user) return 'No user';
              return row.user.names || row.user.email || 'Unknown';
            },
            searchable: true,
          },
          {
            key: 'userLocation',
            label: 'User Location',
            render: (row) => {
              if (!row.user?.location) return 'No location';
              const path = [];
              let loc = row.user.location;
              while (loc) {
                path.unshift(loc.name);
                loc = loc.parent;
              }
              return path.length > 0 ? path.join(', ') : 'No location';
            },
            searchable: true,
          },
          {
            key: 'seatInfo',
            label: 'Seat',
            render: (row) => {
              if (!row.seatModel) return 'No seat';
              return `Row ${row.seatModel.rowNumber || 'N/A'}, Seat ${row.seatModel.seatNumber || 'N/A'}`;
            },
            searchable: false,
          },
          {
            key: 'seatStatus',
            label: 'Seat Status',
            render: (row) => {
              if (!row.seatModel) return 'N/A';
              const isAvailable = row.seatModel.availableSeats;
              return (
                <span className={`badge ${isAvailable ? '' : 'badge-reserved'}`}>
                  {isAvailable ? 'Available' : 'Reserved'}
                </span>
              );
            },
            searchable: false,
          },
          { key: 'id', label: 'Booking ID', searchable: false },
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

