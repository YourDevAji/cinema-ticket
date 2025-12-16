import { useState, useEffect } from 'react';
import { useApi } from '../hooks/useApi';
import Field from '../components/Field';
import SelectField from '../components/SelectField';
import Modal from '../components/Modal';
import DataTable from '../components/DataTable';

const CATEGORY_TYPES = [
  'ACTION',
  'ADVENTURE',
  'COMEDY',
  'DRAMA',
  'HORROR',
  'THRILLER',
  'FRICTION',
  'FANTASY',
  'ROMANCE',
  'MYSTERY',
];

export default function CategoriesPage() {
  const { call, busy } = useApi();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    name: '',
    description: '',
    categoryType: 'ACTION',
    parentName: '',
    parentDescription: '',
  });
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchCategories = async () => {
    const data = await call('All categories', '/categories/all');
    if (data) setCategories(data);
  };

  useEffect(() => {
    fetchCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveParent = async () => {
    if (!form.name || !form.description) {
      setMessageType('error');
      setMessage('Please fill in name and description');
      return;
    }

    setMessage('');
    const result = await call('Add parent category', '/categories/addParentCategory', {
      method: 'POST',
      data: { name: form.name, description: form.description, categoryType: form.categoryType },
    });

    if (result) {
      setMessageType('success');
      setMessage('Parent category created successfully');
      setForm({ name: '', description: '', categoryType: 'ACTION', parentName: '', parentDescription: '' });
      setIsModalOpen(false);
      fetchCategories();
    } else {
      setMessageType('error');
      setMessage('Failed to create parent category');
    }
  };

  const saveWithParent = async () => {
    if (!form.name || !form.description || !form.parentName || !form.parentDescription) {
      setMessageType('error');
      setMessage('Please fill in all fields including parent information');
      return;
    }

    setMessage('');
    const result = await call('Add category with parent', '/categories/addCategoryWithParent', {
      method: 'POST',
      data: { name: form.name, description: form.description, categoryType: form.categoryType },
      query: { parentName: form.parentName, parentDescription: form.parentDescription },
    });

    if (result) {
      setMessageType('success');
      setMessage('Category with parent created successfully');
      setForm({ name: '', description: '', categoryType: 'ACTION', parentName: '', parentDescription: '' });
      setIsModalOpen(false);
      fetchCategories();
    } else {
      setMessageType('error');
      setMessage('Failed to create category with parent');
    }
  };

  const handleAdd = () => {
    setForm({ name: '', description: '', categoryType: 'ACTION', parentName: '', parentDescription: '' });
    setMessage('');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setForm({ name: '', description: '', categoryType: 'ACTION', parentName: '', parentDescription: '' });
    setMessage('');
  };

  const handleDelete = async (category) => {
    if (window.confirm(`Delete category "${category.name}"?`)) {
      await call('Delete category', `/categories/${category.id}`, { method: 'DELETE' });
      fetchCategories();
    }
  };

  return (
    <>
      <header className="hero">
        <div className="hero-content">
          <p className="eyebrow">Categories</p>
          <h1>Movie Category Management</h1>
          <p className="muted">Create parent categories or child categories with parent relationships. Use parent name and description to link child categories.</p>
        </div>
        <div className="hero-meta">
        </div>
      </header>

      {/* Action Bar */}
      <div className="page-actions">
        <button onClick={handleAdd} className="btn-primary">
          + Add Category
        </button>
        <button onClick={fetchCategories} className="ghost" disabled={busy}>
          🔄 Refresh
        </button>
      </div>

      {/* Data Table */}
      <DataTable
        title="All Categories"
        data={categories}
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'description', label: 'Description' },
          {
            key: 'categoryType',
            label: 'Category Type',
            render: (row) => row.categoryType || 'N/A',
          },
          {
            key: 'parentCategory',
            label: 'Parent Category',
            render: (row) => {
              if (!row.parentCategory) return 'No parent';
              return row.parentCategory.name || 'N/A';
            },
            searchable: true,
          },
        ]}
        actions={(row) => (
          <>
            <button className="action-btn action-btn-delete" onClick={() => handleDelete(row)}>
              Delete
            </button>
          </>
        )}
      />

      {/* Create Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title="Add New Category"
        size="medium"
      >
        <div className="modal-form">
          <div className="subgrid">
            <Field
              label="Category Name"
              value={form.name}
              onChange={(v) => setForm({ ...form, name: v })}
              placeholder="e.g., Action"
              required
            />
            <Field
              label="Description"
              value={form.description}
              onChange={(v) => setForm({ ...form, description: v })}
              placeholder="Category description"
              required
            />
            <SelectField
              label="Category Type"
              value={form.categoryType}
              onChange={(v) => setForm({ ...form, categoryType: v })}
              options={CATEGORY_TYPES}
            />
            <div style={{ gridColumn: '1 / -1', padding: '1rem', background: 'var(--bg-tertiary)', borderRadius: '10px', border: '1px solid var(--border-tertiary)' }}>
              <p className="muted small" style={{ marginBottom: '0.75rem' }}>
                <strong>Optional:</strong> Fill parent fields below to create a child category
              </p>
              <Field
                label="Parent Name"
                value={form.parentName}
                onChange={(v) => setForm({ ...form, parentName: v })}
                placeholder="Parent category name (optional)"
              />
              <Field
                label="Parent Description"
                value={form.parentDescription}
                onChange={(v) => setForm({ ...form, parentDescription: v })}
                placeholder="Parent category description (optional)"
              />
            </div>
          </div>
          <div className="actions" style={{ marginTop: '1.5rem' }}>
            <button onClick={saveParent} disabled={busy}>
              Create Parent Category
            </button>
            <button onClick={saveWithParent} disabled={busy}>
              Create Child Category
            </button>
            <button className="ghost" onClick={handleCloseModal}>
              Cancel
            </button>
          </div>
          {message && (
            <div className={`alert ${messageType === 'error' ? 'alert-error' : 'alert-success'}`} style={{ marginTop: '1rem' }}>
              {message}
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
