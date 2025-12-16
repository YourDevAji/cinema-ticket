import { useState } from 'react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

export function useApi() {
  const { token } = useAuth();
  const [busy, setBusy] = useState('');
  const [last, setLast] = useState({ title: 'Ready', payload: 'No calls yet' });

  const call = async (title, path, options = {}) => {
    setBusy(title);
    try {
      const data = await apiRequest(path, { ...options, token });
      setLast({ title, payload: data });
      return data;
    } catch (err) {
      setLast({ title: `${title} failed`, payload: err.message });
      return null;
    } finally {
      setBusy('');
    }
  };

  return { call, busy, last, setLast };
}

