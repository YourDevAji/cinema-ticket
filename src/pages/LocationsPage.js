import { useEffect, useState } from 'react';
import { useApi } from '../hooks/useApi';
import DataTable from '../components/DataTable';
import Field from '../components/Field';
import SelectField from '../components/SelectField';
import Modal from '../components/Modal';

const LOCATION_TYPES = [
  { value: 'PROVINCE', label: 'Province' },
  { value: 'DISTRICT', label: 'District' },
  { value: 'SECTOR', label: 'Sector' },
  { value: 'CELL', label: 'Cell' },
  { value: 'VILLAGE', label: 'Village' },
];

export default function LocationsPage() {
  const { call, busy } = useApi();
  const [locations, setLocations] = useState([]);
  const [loadingParents, setLoadingParents] = useState(false);
  const [form, setForm] = useState({
    code: '',
    name: '',
    description: '',
    type: 'PROVINCE',
    parentId: '',
  });
  const [editing, setEditing] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchLocations = async () => {
    setLoadingParents(true);
    const data = await call('All locations', '/locations');
    if (data) setLocations(data);
    setLoadingParents(false);
  };

  useEffect(() => {
    fetchLocations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async () => {
    if (!form.code || !form.name || !form.type) {
      alert('Please fill in all required fields');
      return;
    }

    // For non-province locations, parentId should be provided
    if (form.type !== 'PROVINCE' && !form.parentId) {
      alert('Please select a parent location');
      return;
    }

    // Prepare payload - include parentId only if it's not a province
    const payload = {
      code: form.code,
      name: form.name,
      description: form.description,
      type: form.type,
      ...(form.type !== 'PROVINCE' && form.parentId ? { parentId: form.parentId } : {}),
    };

    if (editing) {
      await call('Update location', `/locations/${editing}`, { method: 'PUT', data: payload });
    } else {
      await call('Create location', '/locations', { method: 'POST', data: payload });
    }
    setForm({ code: '', name: '', description: '', type: 'PROVINCE', parentId: '' });
    setEditing(null);
    setIsModalOpen(false);
    fetchLocations();
  };

  const handleEdit = (loc) => {
    setEditing(loc.id);
    setForm({
      code: loc.code || '',
      name: loc.name || '',
      description: loc.description || '',
      type: loc.type || 'PROVINCE',
      parentId: loc.parent?.id || '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (loc) => {
    if (window.confirm(`Delete location "${loc.name}"?`)) {
      await call('Delete location', `/locations/${loc.id}`, { method: 'DELETE' });
      fetchLocations();
    }
  };

  const handleAdd = () => {
    setEditing(null);
    setForm({ code: '', name: '', description: '', type: 'PROVINCE', parentId: '' });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditing(null);
    setForm({ code: '', name: '', description: '', type: 'PROVINCE', parentId: '' });
  };

  // Filter parent locations based on type hierarchy
  const getParentOptions = () => {
    if (form.type === 'PROVINCE') {
      return []; // Provinces have no parent
    }
    
    const parentTypes = {
      DISTRICT: 'PROVINCE',
      SECTOR: 'DISTRICT',
      CELL: 'SECTOR',
      VILLAGE: 'CELL',
    };
    
    const parentType = parentTypes[form.type];
    if (!parentType) return [];
    
    // Filter locations by parent type and exclude the current location being edited
    const parentOptions = locations
      .filter((l) => {
        // Match the parent type
        if (l.type !== parentType) return false;
        // If editing, exclude the current location from parent options
        if (editing && l.id === editing) return false;
        return true;
      })
      .map((l) => ({ 
        value: l.id, 
        label: `${l.name} (${l.code || ''}) - ${l.type}` 
      }));
    
    return parentOptions;
  };

  return (
    <>
      <header className="hero">
        <div className="hero-content">
          <p className="eyebrow">Locations</p>
          <h1>Location Hierarchy Management</h1>
          <p className="muted">Manage hierarchical locations: Province, District, Sector, Cell, Village. Select parent location for child levels.</p>
        </div>
        <div className="hero-meta">
          <span className="chip">Total: {locations.length}</span>
        </div>
      </header>

      {/* Action Bar */}
      <div className="page-actions">
        <button onClick={handleAdd} className="btn-primary">
          + Add Location
        </button>
        <button className="ghost" onClick={fetchLocations} disabled={busy}>
          Refresh
        </button>
      </div>

      {/* Create/Update Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editing ? 'Edit Location' : 'Add New Location'}
        size="medium"
      >
        <div className="modal-form">
          <div className="subgrid">
            <Field
              label="Code"
              value={form.code}
              onChange={(v) => setForm({ ...form, code: v })}
              placeholder="e.g., PROV001"
              required
            />
            <Field
              label="Name"
              value={form.name}
              onChange={(v) => setForm({ ...form, name: v })}
              placeholder="Location name"
              required
            />
            <Field
              label="Description"
              value={form.description}
              onChange={(v) => setForm({ ...form, description: v })}
              placeholder="Location description"
            />
            <SelectField
              label="Type"
              value={form.type}
              onChange={(v) => {
                setForm({ ...form, type: v, parentId: '' }); // Reset parent when type changes
              }}
              options={LOCATION_TYPES}
            />
            {form.type !== 'PROVINCE' && (
              <SelectField
                label="Parent Location"
                value={form.parentId}
                onChange={(v) => setForm({ ...form, parentId: v })}
                options={getParentOptions()}
                placeholder={getParentOptions().length === 0 ? 'No parent locations available. Create a parent first.' : 'Select parent location'}
                required={form.type !== 'PROVINCE'}
                loading={loadingParents}
              />
            )}
          </div>
          <div className="actions" style={{ marginTop: '1.5rem' }}>
            <button 
              onClick={handleSave} 
              disabled={busy || !form.code || !form.name || !form.type || (form.type !== 'PROVINCE' && !form.parentId)}
            >
              {editing ? 'Update Location' : 'Create Location'}
            </button>
            <button className="ghost" onClick={handleCloseModal}>
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Data Table */}
      <DataTable
        title="All Locations"
        data={locations}
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'type', label: 'Type' },
          { key: 'code', label: 'Code' },
          { key: 'description', label: 'Description' },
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
