import { useEffect, useState } from 'react';
import { useApi } from '../hooks/useApi';
import DataTable from '../components/DataTable';

export default function SeatsPage() {
  const { call, busy } = useApi();
  const [seats, setSeats] = useState([]);

  const fetchSeats = async () => {
    const data = await call('All seats', '/seats/getAllSeats');
    if (data) setSeats(data);
  };

  useEffect(() => {
    fetchSeats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDelete = async (seat) => {
    if (!seat.id) return;
    if (window.confirm('Delete this seat?')) {
      await call('Delete seat', `/seats/deleteSeat/${seat.id}`, { method: 'DELETE' });
      fetchSeats();
    }
  };

  const handleToggleAvailability = async (seat) => {
    if (!seat.id) return;
    await call('Update seat', `/seats/updateSeat/${seat.id}`, {
      method: 'PUT',
      data: { ...seat, availableSeats: !seat.availableSeats },
    });
    fetchSeats();
  };

  return (
    <>
      <header className="hero">
        <div className="hero-content">
          <p className="eyebrow">Seats</p>
          <h1>Seat Management</h1>
          <p className="muted">
            View and manage seats. Seats are created automatically when you create a booking. You can toggle availability or delete seats here.
          </p>
        </div>
        <div className="hero-meta">
          <span className="chip">Total: {seats.length}</span>
        </div>
      </header>

      {/* Action Bar */}
      <div className="page-actions">
        <button className="ghost" onClick={fetchSeats} disabled={busy}>
          Refresh
        </button>
        <p className="muted small" style={{ margin: 0, alignSelf: 'center' }}>
          💡 Tip: Create seats by creating a booking with seat details
        </p>
      </div>

      {/* Data Table */}
      <DataTable
        title="All Seats"
        data={seats}
        columns={[
          { key: 'rowNumber', label: 'Row' },
          { key: 'seatNumber', label: 'Seat' },
          {
            key: 'availableSeats',
            label: 'Availability',
            render: (row) => (
              <span className={`badge ${row.availableSeats ? '' : 'badge-reserved'}`}>
                {row.availableSeats ? 'Available' : 'Reserved'}
              </span>
            ),
          },
          {
            key: 'booking',
            label: 'Booking',
            render: (row) => {
              if (row.bookingId) {
                return `Booking ${row.bookingId.slice(0, 8)}...`;
              }
              if (row.booking?.id) {
                return `Booking ${row.booking.id.slice(0, 8)}...`;
              }
              return 'No booking';
            },
            searchable: false,
          },
        ]}
        actions={(row) => (
          <>
            <button className="action-btn action-btn-edit" onClick={() => handleToggleAvailability(row)}>
              {row.availableSeats ? 'Reserve' : 'Release'}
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
