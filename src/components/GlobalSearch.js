import { useEffect, useMemo, useState } from 'react';
import { useApi } from '../hooks/useApi';

const sources = [
  { key: 'movies', label: 'Movies', endpoint: '/movies/allMovies', id: (item) => item.id || item.title },
  { key: 'bookings', label: 'Bookings', endpoint: '/booking/allBookings', id: (item) => item.id || item.showTime },
  { key: 'payments', label: 'Payments', endpoint: '/payments/getAllPayments', id: (item) => item.id || `${item.method}-${item.amount}` },
  { key: 'seats', label: 'Seats', endpoint: '/seats/getAllSeats', id: (item) => item.id || `${item.rowNumber}-${item.seatNumber}` },
  { key: 'locations', label: 'Locations', endpoint: '/locations', id: (item) => item.id || item.name },
  { key: 'users', label: 'Users', endpoint: '/users/all', id: (item) => item.id || item.email },
];

export default function GlobalSearch() {
  const { call } = useApi();
  const [term, setTerm] = useState('');
  const [dataset, setDataset] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Clear dataset if term is empty
    if (!term || term.length === 0) {
      setDataset({});
      setLoading(false);
      return;
    }
    
    // If dataset is already loaded, don't fetch again (filtering happens in useMemo)
    if (Object.keys(dataset).length > 0) {
      setLoading(false);
      return;
    }
    
    const fetchAll = async () => {
      setLoading(true);
      try {
        const responses = await Promise.all(sources.map((s) => call(`Global ${s.key}`, s.endpoint)));
        const map = {};
        responses.forEach((data, idx) => {
          if (data && Array.isArray(data)) {
            map[sources[idx].key] = data;
          } else {
            console.warn(`Invalid data for ${sources[idx].key}:`, data);
            map[sources[idx].key] = [];
          }
        });
        setDataset(map);
      } catch (error) {
        console.error('Error fetching search data:', error);
        setDataset({});
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [term]);

  const results = useMemo(() => {
    if (!term || term.length === 0) return [];
    if (Object.keys(dataset).length === 0) return []; // No data loaded yet
    const lower = term.toLowerCase();
    const filtered = sources.flatMap((src) => {
      const items = dataset[src.key] || [];
      return items
        .filter((item) => {
          if (!item) return false;
          try {
            return JSON.stringify(item).toLowerCase().includes(lower);
          } catch (e) {
            return false;
          }
        })
        .slice(0, 4)
        .map((item) => ({
          type: src.label,
          id: src.id(item),
          summary: summarize(src.key, item),
        }));
    });
    return filtered;
  }, [term, dataset]);

  return (
    <div className="global-search">
      <input
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        placeholder="Search..."
        className="global-search-input"
        type="search"
      />
      {term.length > 0 && (
        <div className="global-search-results">
          {loading && (
            <div className="global-search-loading">
              <p className="muted small">Loading data…</p>
            </div>
          )}
          {!loading && Object.keys(dataset).length === 0 && term.length > 0 && (
            <p className="muted small">Loading…</p>
          )}
          {!loading && Object.keys(dataset).length > 0 && results.length === 0 && (
            <p className="muted small">No matches found</p>
          )}
          {!loading &&
            Object.keys(dataset).length > 0 &&
            results.map((res) => (
              <div key={`${res.type}-${res.id}`} className="global-search-row">
                <span className="badge">{res.type}</span>
                <span>{res.summary}</span>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

function summarize(type, item) {
  switch (type) {
    case 'movies':
      return `${item.title || 'Movie'} • ${item.language || '—'}`;
    case 'bookings':
      return `${item.showTime || 'Booking'} • ${item.paymentStatus || '—'}`;
    case 'payments':
      return `${item.amount || 0} • ${item.method || '—'}`;
    case 'seats':
      return `Row ${item.rowNumber} Seat ${item.seatNumber}`;
    case 'locations':
      return `${item.name || 'Location'} • ${item.type || ''}`;
    case 'users':
      return `${item.names || 'User'} • ${item.email || ''}`;
    default:
      return JSON.stringify(item);
  }
}

