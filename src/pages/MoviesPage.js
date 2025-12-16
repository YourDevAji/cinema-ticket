import { useEffect, useState } from 'react';
import { useApi } from '../hooks/useApi';
import DataTable from '../components/DataTable';
import Field from '../components/Field';
import SelectField from '../components/SelectField';
import Modal from '../components/Modal';

export default function MoviesPage() {
  const { call, busy } = useApi();
  const [movies, setMovies] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    bookingId: '',
    title: '',
    category: '',
    duration: '',
    language: '',
  });
  const [editing, setEditing] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchMovies = async () => {
    const data = await call('All movies', '/movies/allMovies');
    if (data) setMovies(data);
  };

  const fetchBookings = async () => {
    const data = await call('All bookings', '/booking/allBookings');
    if (data) setBookings(data);
  };

  const fetchCategories = async () => {
    const data = await call('All categories', '/categories/all');
    if (data) {
      setCategories(data);
      // Set default category if none selected and categories exist
      if (!form.category && data.length > 0) {
        setForm(prev => ({ ...prev, category: data[0].name || data[0].categoryType || '' }));
      }
    }
  };

  useEffect(() => {
    fetchMovies();
    fetchBookings();
    fetchCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async () => {
    if (!form.title || !form.duration || !form.language) {
      alert('Please fill in all required fields');
      return;
    }

    if (editing) {
      // Update logic if available
      await call('Update movie', `/movies/update/${editing}`, {
        method: 'PUT',
        data: form,
      });
    } else {
      await call('Add movie', '/movies/addMovie', {
        method: 'POST',
        query: {
          ...(form.bookingId ? { bookingId: form.bookingId } : {}),
          title: form.title,
          category: form.category,
          duration: form.duration,
          language: form.language,
        },
      });
    }
    setForm({ bookingId: '', title: '', category: categories.length > 0 ? (categories[0].name || categories[0].categoryType || '') : '', duration: '', language: '' });
    setEditing(null);
    setIsModalOpen(false);
    fetchMovies();
  };

  const handleEdit = (movie) => {
    setEditing(movie.id);
    // Extract category - handle both string and object formats
    let categoryValue = categories.length > 0 ? (categories[0].name || categories[0].categoryType || '') : '';
    if (movie.category) {
      if (typeof movie.category === 'string') {
        categoryValue = movie.category;
      } else if (movie.category.name) {
        categoryValue = movie.category.name;
      } else if (movie.category.categoryType) {
        categoryValue = movie.category.categoryType;
      }
    }
    setForm({
      bookingId: movie.bookingId || '',
      title: movie.title || '',
      category: categoryValue,
      duration: movie.duration || '',
      language: movie.language || '',
    });
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditing(null);
    setForm({ 
      bookingId: '', 
      title: '', 
      category: categories.length > 0 ? (categories[0].name || categories[0].categoryType || '') : '', 
      duration: '', 
      language: '' 
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditing(null);
    setForm({ 
      bookingId: '', 
      title: '', 
      category: categories.length > 0 ? (categories[0].name || categories[0].categoryType || '') : '', 
      duration: '', 
      language: '' 
    });
  };

  const handleDelete = async (movie) => {
    if (!movie.id) return;
    if (window.confirm(`Delete "${movie.title}"?`)) {
      await call('Delete movie', `/movies/delete/${movie.id}`, { method: 'DELETE' });
      fetchMovies();
    }
  };

  return (
    <>
      <header className="hero">
        <div className="hero-content">
          <p className="eyebrow">Movies</p>
          <h1>Movie Catalog Management</h1>
          <p className="muted">Create, view, update, and delete movies. Attach movies to bookings via booking ID.</p>
        </div>
        <div className="hero-meta">
          <span className="chip">Total: {movies.length}</span>
        </div>
      </header>

      {/* Action Bar */}
      <div className="page-actions">
        <button onClick={handleAdd} className="btn-primary">
          + Add Movie
        </button>
        <button className="ghost" onClick={fetchMovies} disabled={busy}>
          Refresh
        </button>
      </div>

      {/* Create/Update Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editing ? 'Edit Movie' : 'Add New Movie'}
      >
        <div className="modal-form">
          <div className="subgrid">
            <Field
              label="Title"
              value={form.title}
              onChange={(v) => setForm({ ...form, title: v })}
              placeholder="Movie title"
              required
            />
            <SelectField
              label="Category"
              value={form.category}
              onChange={(v) => setForm({ ...form, category: v })}
              options={categories.map(cat => cat.name || cat.categoryType || 'Unknown')}
              placeholder={categories.length === 0 ? 'No categories available. Create categories first.' : 'Select category'}
              loading={categories.length === 0 && busy}
            />
            <Field
              label="Duration"
              value={form.duration}
              onChange={(v) => setForm({ ...form, duration: v })}
              placeholder="e.g., 180m"
              required
            />
            <Field
              label="Language"
              value={form.language}
              onChange={(v) => setForm({ ...form, language: v })}
              placeholder="e.g., English"
              required
            />
          </div>
          <div className="actions" style={{ marginTop: '1.5rem' }}>
            <button onClick={handleSave} disabled={busy}>
              {editing ? 'Update Movie' : 'Create Movie'}
            </button>
            <button className="ghost" onClick={handleCloseModal}>
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Data Table */}
      <DataTable
        title="Movies Catalog"
        data={movies}
        columns={[
          { key: 'title', label: 'Title' },
          { key: 'language', label: 'Language' },
          {
            key: 'category',
            label: 'Category',
            render: (row) => {
              if (!row.category) return 'No category';
              if (typeof row.category === 'string') return row.category;
              return row.category.name || row.category.categoryType || 'Unknown';
            },
          },
          { key: 'duration', label: 'Duration' },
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

