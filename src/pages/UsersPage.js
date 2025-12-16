import { useEffect, useState } from 'react';
import { useApi } from '../hooks/useApi';
import DataTable from '../components/DataTable';
import Field from '../components/Field';
import SelectField from '../components/SelectField';
import Modal from '../components/Modal';
import LocationSelector from '../components/LocationSelector';

const USER_ROLES = [
  { value: 'ADMIN', label: 'Admin' },
  { value: 'USER', label: 'User' },
  { value: 'MANAGER', label: 'Manager' },
  { value: 'CUSTOMER', label: 'Customer' },
];

export default function UsersPage() {
  const { call, busy } = useApi();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    names: '',
    email: '',
    phoneNumber: '',
    role: 'USER',
    password: '',
    locationId: '',
  });
  const [editing, setEditing] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchUsers = async () => {
    const data = await call('All users', '/users/all');
    if (data) setUsers(data);
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async () => {
    if (!form.names || !form.email || !form.phoneNumber || !form.role) {
      alert('Please fill in all required fields');
      return;
    }

    // Prepare payload with location object if locationId is provided
    const payload = {
      names: form.names,
      email: form.email,
      phoneNumber: form.phoneNumber,
      role: form.role,
      ...(form.password && { password: form.password }),
      ...(form.locationId && { location: { id: form.locationId } }),
    };

    if (editing) {
      await call('Update user', `/users/update/${editing}`, { method: 'PUT', data: payload });
    } else {
      if (!form.password) {
        alert('Password is required for new users');
        return;
      }
      await call('Create user', '/users/save', { method: 'POST', data: payload });
    }
    setForm({ names: '', email: '', phoneNumber: '', role: 'USER', password: '', locationId: '' });
    setEditing(null);
    setIsModalOpen(false);
    fetchUsers();
  };

  const handleEdit = (user) => {
    setEditing(user.id);
    setForm({
      names: user.names || '',
      email: user.email || '',
      phoneNumber: user.phoneNumber || '',
      role: user.role || 'USER',
      password: '', // Don't pre-fill password
      locationId: user.location?.id || '',
    });
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditing(null);
    setForm({ names: '', email: '', phoneNumber: '', role: 'USER', password: '', locationId: '' });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditing(null);
    setForm({ names: '', email: '', phoneNumber: '', role: 'USER', password: '', locationId: '' });
  };

  const handleDelete = async (user) => {
    if (window.confirm(`Delete user "${user.names || user.email}"?`)) {
      await call('Delete user', `/users/delete/${user.id}`, { method: 'DELETE' });
      fetchUsers();
    }
  };

  return (
    <>
      <header className="hero">
        <div className="hero-content">
          <p className="eyebrow">Users</p>
          <h1>User Management</h1>
          <p className="muted">Create, view, update, and delete user accounts with role-based access control.</p>
        </div>
        <div className="hero-meta">
          <span className="chip">Total: {users.length}</span>
        </div>
      </header>

      {/* Action Bar */}
      <div className="page-actions">
        <button onClick={handleAdd} className="btn-primary">
          + Add User
        </button>
        <button className="ghost" onClick={fetchUsers} disabled={busy}>
          Refresh
        </button>
      </div>

      {/* Create/Update Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editing ? 'Edit User' : 'Add New User'}
      >
        <div className="modal-form">
          <div className="subgrid">
            <Field
              label="Full Name"
              value={form.names}
              onChange={(v) => setForm({ ...form, names: v })}
              placeholder="John Doe"
              required
            />
            <Field
              label="Email"
              value={form.email}
              onChange={(v) => setForm({ ...form, email: v })}
              type="email"
              placeholder="user@example.com"
              required
            />
            <Field
              label="Phone Number"
              value={form.phoneNumber}
              onChange={(v) => setForm({ ...form, phoneNumber: v })}
              placeholder="0781234567"
              required
            />
            <SelectField
              label="Role"
              value={form.role}
              onChange={(v) => setForm({ ...form, role: v })}
              options={USER_ROLES}
            />
            <LocationSelector
              label="Location"
              value={form.locationId}
              onChange={(v) => setForm({ ...form, locationId: v })}
            />
            <Field
              label="Password"
              type="password"
              value={form.password}
              onChange={(v) => setForm({ ...form, password: v })}
              placeholder={editing ? 'Leave empty to keep current' : 'Enter password'}
              required={!editing}
            />
          </div>
          <div className="actions" style={{ marginTop: '1.5rem' }}>
            <button 
              onClick={handleSave} 
              disabled={busy || !form.names || !form.email || !form.phoneNumber || !form.role || (!editing && !form.password)}
            >
              {editing ? 'Update User' : 'Create User'}
            </button>
            <button className="ghost" onClick={handleCloseModal}>
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Data Table */}
      <DataTable
        title="All Users"
        data={users}
        columns={[
          { key: 'names', label: 'Name' },
          { key: 'email', label: 'Email' },
          { key: 'phoneNumber', label: 'Phone' },
          { key: 'role', label: 'Role' },
          {
            key: 'location',
            label: 'Location',
            render: (row) => {
              if (!row.location) return 'No location';
              const path = [];
              let loc = row.location;
              while (loc) {
                path.unshift(loc.name);
                loc = loc.parent;
              }
              return path.length > 0 ? path.join(', ') : 'No location';
            },
            searchable: true,
          },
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
